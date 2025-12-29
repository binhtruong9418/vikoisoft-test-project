import { localUsers } from '../data/userData.js';

class ReportService {
    static async fetchExternalActivity(userId, timeout = 6000) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);

        try {
            const response = await fetch(`http://localhost:3000/mock/external/${userId}`, {
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            clearTimeout(timeoutId);
            if (error.name === 'AbortError') {
                console.warn(`Timeout for user ${userId}, using default activity`);
                return { activity_count: 0 };
            }
            console.error(`Error fetching activity for user ${userId}:`, error.message);
            return { activity_count: 0 };
        }
    }

    static async generateReport() {
        try {
            const startTime = Date.now();

            const externalDataPromises = localUsers.map(user =>
                this.fetchExternalActivity(user.id).then(activity => ({
                    userId: user.id,
                    ...activity
                }))
            );

            const externalResults = await Promise.allSettled(externalDataPromises);

            const report = localUsers.map(user => {
                const externalResult = externalResults.find(result =>
                    result.status === 'fulfilled' && result.value.userId === user.id
                );

                const activityCount = externalResult?.value?.activity_count || 0;

                return {
                    id: user.id,
                    name: user.name,
                    last_login: user.last_login,
                    activity_count: activityCount,
                    status: externalResult?.status || 'rejected'
                };
            });

            const endTime = Date.now();

            return {
                users: report,
                metadata: {
                    total_users: localUsers.length,
                    processing_time_ms: endTime - startTime,
                    successful_fetches: externalResults.filter(r => r.status === 'fulfilled').length,
                    failed_fetches: externalResults.filter(r => r.status === 'rejected').length
                }
            };
        } catch (error) {
            console.error('Error generating report:', error);
            throw error;
        }
    }
}

export default ReportService;