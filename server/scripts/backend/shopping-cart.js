class ShoppingCart {
    constructor(items = []) {
        this._items = items;
    }

    // Add an item to the cart
    addItem(item) {
        // If item with same SKU and size exists, increase quantity
        const existing = this._items.find(
            i => i.SKU === item.SKU && i.size === item.size
        );
        if (existing) {
            existing.quantity += item.quantity;
        } else {
            this._items.push({ ...item });
        }
    }

    // Remove an item by SKU and size
    removeItem(SKU, size) {
        const idx = this._items.findIndex(
            i => i.SKU === SKU && i.size === size
        );
        if (idx !== -1) {
            this._items.splice(idx, 1);
            return true;
        }
        return false;
    }

    // Get all items in the cart
    getItems() {
        return this._items;
    }

    // Calculate total cost
    getTotalCost() {
        return this._items.reduce((total, item) => {
            const price = parseFloat(item.Price);
            return total + (isNaN(price) ? 0 : price * (item.quantity || 1));
        }, 0);
    }
}

module.exports = ShoppingCart;
