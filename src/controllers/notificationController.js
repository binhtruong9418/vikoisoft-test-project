import NotificationService from '../services/notificationService.js';

class NotificationController {
    static async sendNotification(req, res) {
        try {
            const job = await NotificationService.sendNotification(req.body);
            res.status(202).json({
                success: true,
                message: 'Notification queued successfully',
                data: { job_id: job.id }
            });
        } catch (error) {
            console.error('Error sending notification:', error);
            res.status(500).json({
                error: 'Failed to queue notification',
                message: error.message
            });
        }
    }

    static async updateOrderStatus(req, res) {
        try {
            const { orderId } = req.params;
            const { status, email } = req.body;

            const job = await NotificationService.sendOrderStatusUpdate(
                orderId, 
                status, 
                email
            );
            
            res.status(202).json({
                success: true,
                message: 'Order status updated and notification queued',
                data: { job_id: job.id, status }
            });
        } catch (error) {
            console.error('Error updating order status:', error);
            res.status(500).json({
                error: 'Failed to update order status',
                message: error.message
            });
        }
    }
}

export default NotificationController;
