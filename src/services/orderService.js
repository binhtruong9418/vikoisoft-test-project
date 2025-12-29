let orders = [];
let nextId = 1;

class OrderService {
    static createOrder(orderData) {
        const order = {
            id: nextId++,
            user_id: orderData.user_id,
            items: orderData.items,
            note: orderData.note || null,
            status: 'pending',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        };

        orders.push(order);
        return order;
    }

    static getAllOrders() {
        return orders;
    }

    static getOrderById(id) {
        return orders.find(order => order.id === parseInt(id));
    }

    static updateOrderStatus(id, status) {
        const order = this.getOrderById(id);
        if (order) {
            order.status = status;
            order.updated_at = new Date().toISOString();
            return order;
        }
        return null;
    }
}

export default OrderService;