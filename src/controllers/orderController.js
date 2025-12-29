import OrderService from '../services/orderService.js';

class OrderController {
    static async createOrder(req, res) {
        try {
            const order = OrderService.createOrder(req.body);

            res.status(201).json({
                success: true,
                message: 'Order created successfully',
                data: order
            });
        } catch (error) {
            console.error('Error creating order:', error);
            res.status(500).json({
                error: 'Failed to create order',
                message: error.message
            });
        }
    }

    static async getOrders(req, res) {
        try {
            const orders = OrderService.getAllOrders();

            res.json({
                success: true,
                data: orders
            });
        } catch (error) {
            console.error('Error fetching orders:', error);
            res.status(500).json({
                error: 'Failed to fetch orders',
                message: error.message
            });
        }
    }

    static async getOrder(req, res) {
        try {
            const order = OrderService.getOrderById(req.params.id);

            if (!order) {
                return res.status(404).json({
                    error: 'Order not found'
                });
            }

            res.json({
                success: true,
                data: order
            });
        } catch (error) {
            console.error('Error fetching order:', error);
            res.status(500).json({
                error: 'Failed to fetch order',
                message: error.message
            });
        }
    }
}

export default OrderController;