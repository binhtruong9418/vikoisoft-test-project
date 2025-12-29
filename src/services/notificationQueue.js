import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

class NotificationQueue {
    constructor() {
        this.queue = [];
        this.processing = false;
        this.logFile = path.join(__dirname, '../logs/notifications.log');
        this.processedCount = 0;
        this.failedCount = 0;
    }

    // Add notification to queue
    async enqueue(notification) {
        const job = {
            id: Date.now() + Math.random(),
            email: notification.email.trim().toLowerCase(),
            subject: notification.subject.trim(),
            message: notification.message.trim(),
            order_id: notification.order_id || null,
            status: 'queued',
            created_at: new Date().toISOString(),
            retries: 0,
            max_retries: 3
        };

        this.queue.push(job);
        console.log(`[QUEUE] Added notification ${job.id} to queue. Queue size: ${this.queue.length}`);

        // Start processing if not already processing
        if (!this.processing) {
            this.processQueue();
        }

        return job;
    }

    // Process queue with batch processing for high concurrency
    async processQueue() {
        if (this.processing || this.queue.length === 0) return;

        this.processing = true;
        console.log(`[QUEUE] Started processing ${this.queue.length} notifications...`);

        while (this.queue.length > 0) {
            // Process in batches of 20 for high concurrency
            const batchSize = Math.min(20, this.queue.length);
            const batch = this.queue.splice(0, batchSize);

            console.log(`[QUEUE] Processing batch of ${batchSize} notifications...`);

            // Process batch in parallel
            const promises = batch.map(job => this.processNotification(job));
            await Promise.allSettled(promises);
        }

        this.processing = false;
        console.log(`[QUEUE] Processing completed. Processed: ${this.processedCount}, Failed: ${this.failedCount}`);
    }

    async processNotification(job) {
        try {
            job.status = 'processing';
            job.started_at = new Date().toISOString();

            // Simulate email sending
            await this.sendEmail(job);

            job.status = 'sent';
            job.completed_at = new Date().toISOString();
            this.processedCount++;

            await this.logResult(job, 'SUCCESS');
            console.log(`[EMAIL] ✓ Sent: ${job.subject} to ${job.email}`);

        } catch (error) {
            job.retries++;
            job.error = error.message;
            job.last_error_at = new Date().toISOString();

            if (job.retries >= job.max_retries) {
                job.status = 'failed';
                this.failedCount++;
                await this.logResult(job, 'FAILED', error.message);
                console.log(`[EMAIL] ✗ Failed permanently: ${job.subject} - ${error.message}`);
            } else {
                job.status = 'retry';
                this.queue.push(job); // Re-queue for retry
                await this.logResult(job, 'RETRY', error.message);
                console.log(`[EMAIL] ⚠ Retry ${job.retries}/${job.max_retries}: ${job.subject}`);
            }
        }
    }

    async sendEmail(job) {
        // Validate job data before sending email
        if (!job.email || !job.subject || !job.message) {
            throw new Error('Invalid job data: missing required email fields');
        }

        // Additional email validation before sending
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(job.email)) {
            throw new Error(`Invalid email address: ${job.email}`);
        }

        // Random delay to simulate network latency
        const delay = Math.random() * 100 + 50;
        await new Promise(resolve => setTimeout(resolve, delay));

        // Simulate 10% failure rate for testing retry logic
        if (Math.random() < 0.1) {
            throw new Error('SMTP server temporarily unavailable');
        }

        // Simulate email sending via console.log (as required)
        console.log(`📧 EMAIL SENT:
    To: ${job.email}
    Subject: ${job.subject}
    Message: ${job.message}
    Order ID: ${job.order_id || 'N/A'}
    Sent At: ${new Date().toISOString()}`);
    }

    async logResult(job, status, error = null) {
        const logEntry = {
            timestamp: new Date().toISOString(),
            job_id: job.id,
            status: status,
            email: job.email,
            subject: job.subject,
            order_id: job.order_id,
            retries: job.retries,
            processing_time_ms: job.completed_at ?
                new Date(job.completed_at) - new Date(job.started_at) : null,
            error: error
        };

        try {
            await fs.mkdir(path.dirname(this.logFile), { recursive: true });
            await fs.appendFile(this.logFile, JSON.stringify(logEntry) + '\n');
        } catch (logError) {
            console.error('[LOG] Failed to write log:', logError);
        }
    }

    getStatus() {
        return {
            queue_size: this.queue.length,
            is_processing: this.processing,
            total_processed: this.processedCount,
            total_failed: this.failedCount,
            success_rate: this.processedCount + this.failedCount > 0 ?
                (this.processedCount / (this.processedCount + this.failedCount) * 100).toFixed(2) + '%' : '0%'
        };
    }
}

export default NotificationQueue;