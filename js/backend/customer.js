/**
 * Customer class for managing customer accounts and interactions
 * JavaScript implementation of the Python Customer class
 */

// Import required classes
const ShoppingCart = require('./shopping-cart.js');
const OrderHistory = require('./order-history.js');
const { Order } = require('./order.js');

// Customer class
class Customer {
    static _userIdCounter = 0;

    constructor(firstName, lastName, address, email, password) {
        Customer._userIdCounter += 1;
        this.userId = Customer._userIdCounter;
        this.firstName = firstName;
        this.lastName = lastName;
        this.address = address;
        this.email = email;
        this._password = password;
        // Use ShoppingCart from shopping-cart.js
        this.cart = new ShoppingCart();
        // Use OrderHistory from order-history.js
        this.orderHistory = new OrderHistory();
        this.loggedIn = false;
    }

    searchItem(item) {
        console.log(`Searching for item: ${item.name}`);
        return item;
    }

    addToCart(item) {
        this.cart.addItem(item);
        console.log(`Added ${item.name} to cart.`);
    }

    checkout(shippingMethod = 'general') {
        if (!this.loggedIn) {
            console.log("Not logged in");
            console.log("Do not save order");
            return;
        }
        if (this.cart.isEmpty()) {
            console.log("Cart is empty.");
            return;
        }
        // Use Order from order.js
        const order = new Order(this.cart, this, shippingMethod);
        order.placeOrder();
        this.orderHistory.addOrder(order);
        // Create a new ShoppingCart instance after checkout
        this.cart = new ShoppingCart();
        console.log("Order placed successfully.");
    }

    login(email, password) {
        if (this.email === email && this._password === password) {
            this.loggedIn = true;
            console.log("Login successful.");
            return true;
        } else {
            console.log("Invalid email or password.");
            return false;
        }
    }

    logout() {
        this.loggedIn = false;
        console.log("Logged out.");
    }

    signup() {
        // Implementation for signup functionality
        console.log("Signup functionality not implemented.");
    }

    updateInfo(updates) {
        for (const [key, value] of Object.entries(updates)) {
            if (this.hasOwnProperty(key) && key !== '_password' && key !== 'userId') {
                this[key] = value;
                console.log(`${key} updated to ${value}`);
            } else {
                console.log(`Invalid attribute: ${key}`);
            }
        }
    }

    deleteAccount() {
        this.loggedIn = false;
        this.email = null;
        this._password = null;
        this.orderHistory = new OrderHistory();
        this.cart = null;
        console.log("Account deleted.");
    }

    // Additional utility methods
    getFullName() {
        return `${this.firstName} ${this.lastName}`;
    }

    getCartTotal() {
        return this.cart.getTotalCost();
    }

    getOrderCount() {
        return Object.keys(this.orderHistory._orders).length;
    }

    isLoggedIn() {
        return this.loggedIn;
    }

    // Cart management methods
    removeFromCart(item) {
        const removed = this.cart.removeItem(item);
        if (removed) {
            console.log(`Removed ${item.name} from cart.`);
        } else {
            console.log(`Item ${item.name} not found in cart.`);
        }
        return removed;
    }

    clearCart() {
        this.cart.clear();
        console.log("Cart cleared.");
    }

    getCartItemCount() {
        return this.cart.getItemCount();
    }

    getCartItems() {
        return this.cart.items;
    }

    getCartId() {
        return this.cart.getId();
    }
}

// Export classes for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        Customer
    };
}
