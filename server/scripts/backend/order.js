const fs = require('fs');
const path = require('path');
const Payment = require('./payment.js');
const ShoppingCart = require('./shopping-cart.js');

class Order {
    constructor() {
        this.ordersPath = path.join(__dirname, '../../data/orders/orders.json');
        this.payment = new Payment();
    }

    // Helper to generate next order ID
    getNextOrderId() {
        let orders = [];
        try {
            orders = JSON.parse(fs.readFileSync(this.ordersPath, 'utf8'));
        } catch (e) {}
        if (!orders.length) return 'ORD-00000-00000-00000';
        const lastOrder = orders[orders.length - 1];
        const lastId = lastOrder.OrderID || 'ORD-00000-00000-00000';
        const num = parseInt(lastId.split('-').pop(), 10) + 1;
        return `ORD-00000-00000-${num.toString().padStart(5, '0')}`;
    }

    // Create an order
    createOrder(userEmail, paymentInfo, customerInstance) {
        // Get user info and cart
        const accounts = customerInstance.readAllAccounts();
        const user = accounts.find(acc => acc.email === userEmail);
        if (!user) return { success: false, error: 'User not found' };
        const cart = user.cart || [];
        if (!cart.length) return { success: false, error: 'Cart is empty' };

        // Get payment info from backend
        const backendPaymentInfo = customerInstance.getPaymentInfo(userEmail);
        if (!backendPaymentInfo) return { success: false, error: 'No payment info on file' };

        // Process payment
        const paymentResult = this.payment.processPayment(backendPaymentInfo);
        if (!paymentResult) return { success: false, error: 'Payment failed' };

        // Generate order ID
        const orderId = this.getNextOrderId();
        const now = new Date();
        const datePlaced = now.toISOString().slice(0, 10);
        const timePlaced = now.toTimeString().slice(0, 8);

        // Calculate totals
        const productsPrice = cart.reduce((sum, item) => sum + (parseFloat(item.Price) || 0) * (item.quantity || 1), 0);
        const shippingPrice = productsPrice > 0 ? 5 : 0;
        const tax = productsPrice * 0.0725;
        const totalPrice = productsPrice + shippingPrice + tax;

        // Build order object
        const order = {
            OrderID: orderId,
            CustomerEmail: userEmail,
            ShippingAddress: `${user.shippingAddress?.street || ''}, ${user.shippingAddress?.city || ''}, ${user.shippingAddress?.state || ''}, ${user.shippingAddress?.zip || ''}`,
            BillingAddress: `${user.billingAddress?.street || ''}, ${user.billingAddress?.city || ''}, ${user.billingAddress?.state || ''}, ${user.billingAddress?.zip || ''}`,
            DatePlaced: datePlaced,
            TimePlaced: timePlaced,
            ItemsOrdered: cart,
            ProductsPrice: productsPrice,
            ShippingPrice: shippingPrice,
            Tax: tax,
            TotalPrice: totalPrice,
            Status: 'Processing'
        };

        // Write to orders.json
        let orders = [];
        try {
            orders = JSON.parse(fs.readFileSync(this.ordersPath, 'utf8'));
        } catch (e) {}
        orders.push(order);
        fs.writeFileSync(this.ordersPath, JSON.stringify(orders, null, 2));

        // Add order number to user's orders array
        customerInstance.addOrderToUser(userEmail, orderId);

        return { success: true, order };
    }
}

module.exports = Order;
