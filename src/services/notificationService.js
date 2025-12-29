import NotificationQueue from './notificationQueue.js';
import OrderService from './orderService.js';

const notificationQueue = new NotificationQueue();

class NotificationService {
    // Send order status update notification
    static async sendOrderStatusUpdate(orderId, status, userEmail) {
        const order = OrderService.getOrderById(orderId);
        if (!order) {
            throw new Error(`Order ${orderId} not found`);
        }

        const notification = {
            email: userEmail.trim().toLowerCase(),
            subject: `Order #${orderId} - Status Update`,
            message: `Your order #${orderId} status has been updated to: ${status.toUpperCase()}`,
            order_id: orderId
        };

        // Update order status
        OrderService.updateOrderStatus(orderId, status.toLowerCase());

        // Queue notification
        return await notificationQueue.enqueue(notification);
    }

    static async sendNotification(notification) {
        return await notificationQueue.enqueue(notification);
    }
}

export default NotificationService;