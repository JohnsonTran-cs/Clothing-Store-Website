const fs = require('fs');
const path = require('path');

class OrderHistory {
    constructor() {
        this.ordersPath = path.join(__dirname, '../../data/orders/orders.json');
    }

    getUserOrders(userEmail) {
        try {
            const orders = JSON.parse(fs.readFileSync(this.ordersPath, 'utf8'));
            return orders.filter(order => order.CustomerEmail === userEmail);
        } catch (error) {
            return [];
        }
    }

    getOrderById(orderId) {
        try {
            const orders = JSON.parse(fs.readFileSync(this.ordersPath, 'utf8'));
            return orders.find(order => order.OrderID === orderId) || null;
        } catch (error) {
            return null;
        }
    }
}

module.exports = OrderHistory; 