/**
 * Order History class for viewing all orders
 * JavaScript implementation of the Python OrderHistory class
 */

class OrderHistory {
    static _idCount = 0;

    constructor() {
        OrderHistory._idCount += 1;
        this._idCount = OrderHistory._idCount;
        this._orders = {};
    }

    /**
     * Add an order to the history
     * @param {Order} order - The order to add
     */
    addOrder(order) {
        this._orders[order.orderId] = order;
    }

    /**
     * View all orders in history
     */
    viewHistory() {
        if (Object.keys(this._orders).length === 0) {
            console.log("No orders available.");
            return;
        }
        
        for (const [orderId, order] of Object.entries(this._orders)) {
            console.log("*".repeat(30));
            console.log(`Order ID: ${orderId}`);
            console.log(`User: ${order._user ? order._user.firstName + ' ' + order._user.lastName : 'Unknown'}`);
            
            const items = order._cart ? order._cart.items : [];
            const itemNames = items.map(item => item.name || 'Unknown Item');
            console.log(`Items: [${itemNames.join(', ')}]`);
            
            console.log(`Total: ${order._total || 0}`);
            console.log(`Shipping Method: ${order._shipping ? order._shipping.method : 'Unknown'}`);
            console.log(`Status: ${order._shipping ? order._shipping.status : 'Unknown'}`);
            console.log(`Order Date: ${order._orderDate ? order._orderDate.toLocaleDateString() : 'Unknown'}`);
        }
    }

    /**
     * View a specific order by ID
     * @param {number|string} orderId - The order ID to view
     */
    viewOrder(orderId) {
        const order = this._orders[orderId];
        if (order) {
            console.log(`Order ID: ${orderId}`);
            console.log(`User: ${order._user ? order._user.firstName + ' ' + order._user.lastName : 'Unknown'}`);
            
            const items = order._cart ? order._cart.items : [];
            const itemNames = items.map(item => item.name || 'Unknown Item');
            console.log(`Items: [${itemNames.join(', ')}]`);
            
            console.log(`Total: ${order._total || 0}`);
            console.log(`Shipping Method: ${order._shipping ? order._shipping.method : 'Unknown'}`);
            console.log(`Status: ${order._shipping ? order._shipping.status : 'Unknown'}`);
            console.log(`Order Date: ${order._orderDate ? order._orderDate.toLocaleDateString() : 'Unknown'}`);
        } else {
            console.log("Order not found.");
        }
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = OrderHistory;
}
