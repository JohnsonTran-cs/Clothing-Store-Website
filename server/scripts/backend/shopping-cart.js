class ShoppingCart {
    constructor(items = []) {
        this._items = items;
    }


    addItem(item) {
        
        const existing = this._items.find(
            i => i.SKU === item.SKU && i.size === item.size
        );
        if (existing) {
            existing.quantity += item.quantity;
        } else {
            this._items.push({ ...item });
        }
    }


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


    getItems() {
        return this._items;
    }


    getTotalCost() {
        return this._items.reduce((total, item) => {
            const price = parseFloat(item.Price);
            return total + (isNaN(price) ? 0 : price * (item.quantity || 1));
        }, 0);
    }



    
    clearCart() {
        this._items = [];
    }
}

module.exports = ShoppingCart;
