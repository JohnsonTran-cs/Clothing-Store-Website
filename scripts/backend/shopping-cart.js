/**
 * Shopping Cart class for containing customer items
 * JavaScript implementation of the Python ShoppingCart class
 */

class ShoppingCart {
    static _idCount = 0;

    constructor() {
        ShoppingCart._idCount += 1; // increment instance of each obj
        this._idCount = ShoppingCart._idCount;
        this._items = [];
    }

    /**
     * Appends item to cart
     * @param {Item} item - The item to add to the cart
     */
    addItem(item) {
        this._items.push(item);
    }

    /**
     * Removes item from cart
     * @param {Item} item - The item to remove from the cart
     * @returns {boolean} - True if item was removed, false if not found
     */
    removeItem(item) {
        const index = this._items.indexOf(item);
        if (index !== -1) {
            this._items.splice(index, 1);
            return true;
        }
        return false;
    }

    /**
     * Gets cost of cart
     * @returns {number} - Total cost of all items in cart
     */
    getTotalCost() {
        return this._items.reduce((total, item) => {
            // Ensure price is a valid number
            const price = parseFloat(item.price);
            return total + (isNaN(price) ? 0 : price);
        }, 0);
    }

    /**
     * Getter for items array (equivalent to Python @property)
     * @returns {Array} - Array of items in the cart
     */
    get items() {
        return this._items;
    }

    /**
     * Get cart ID
     * @returns {number} - The cart's unique ID
     */
    getId() {
        return this._idCount;
    }

    /**
     * Check if cart is empty
     * @returns {boolean} - True if cart is empty, false otherwise
     */
    isEmpty() {
        return this._items.length === 0;
    }

    /**
     * Get number of items in cart
     * @returns {number} - Number of items in the cart
     */
    getItemCount() {
        return this._items.length;
    }

    /**
     * Clear all items from cart
     */
    clear() {
        this._items = [];
    }

    /**
     * Check if cart contains a specific item
     * @param {Item} item - The item to check for
     * @returns {boolean} - True if item is in cart, false otherwise
     */
    contains(item) {
        return this._items.includes(item);
    }

    /**
     * Get items by category
     * @param {string} category - The category to filter by
     * @returns {Array} - Array of items in the specified category
     */
    getItemsByCategory(category) {
        return this._items.filter(item => item.category === category);
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ShoppingCart;
}
