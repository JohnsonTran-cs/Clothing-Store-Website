/**
 * Order class to handle order interactions
 * JavaScript implementation of the Python Order class
 */

// Import required classes
const Shipping = require('./shipping.js');
const Payment = require('./payment.js');

// Main Order class
class Order {
    static _idCount = 0;

    constructor(cart, user, method) {
        Order._idCount += 1;
        this._idCount = Order._idCount;
        this._cart = cart;
        this._user = user;
        this._orderDate = new Date();
        // Use Shipping from shipping.js
        this._shipping = new Shipping(method);
        this._total = this._calculateTotal();
    }

    /**
     * Calculate total cost of items in cart
     * @returns {number} - Total cost
     */
    _calculateTotal() {
        if (!this._cart || !this._cart.items) {
            return 0;
        }
        return this._cart.items.reduce((total, item) => {
            const price = parseFloat(item.price) || 0;
            return total + price;
        }, 0);
    }

    /**
     * Places order for items in Cart
     */
    placeOrder() {
        // Use Payment from payment.js
        const payment = new Payment(
            this._idCount,
            102030405060708,  // card_num
            123,              // cvv
            "01/12",          // exp
            "John Doe",       // name
            this._total       // total
        );

        payment.checkValidPayment();
        payment.processPayment();
        this._shipping.datePlaced = this._orderDate;
    }

    /**
     * Cancel the order
     */
    cancelOrder() {
        this._shipping.setStatus("canceled");
    }

    /**
     * Track the order
     * @returns {string} - Current shipping status
     */
    trackOrder() {
        return this._shipping.getStatus();
    }

    /**
     * View order details
     * @returns {Array} - List of items in cart
     */
    viewOrder() {
        return this._cart ? this._cart.items : [];
    }

    /**
     * Send email confirmation
     */
    sendEmail() {
        console.log(this._user.email);
        console.log(this._cart ? this._cart.items : []);
    }

    /**
     * Get order ID
     * @returns {number} - The order ID
     */
    get orderId() {
        return this._idCount;
    }
}

// Export classes for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        Order
    };
}
