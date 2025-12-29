import ReportService from '../services/reportService.js';

class ReportController {
    static async getReport(req, res) {
        try {
            const report = await ReportService.generateReport();

            res.json({
                success: true,
                data: report,
            });
        } catch (error) {
            console.error('Error generating report:', error);
            res.status(500).json({
                error: 'Failed to generate report',
                message: error.message
            });
        }
    }
}

export default ReportController;