/**
 * Promotion class to discount items
 * JavaScript implementation of the Python Promotion class
 */

class Promotion {
    constructor(start, end, rate = 0, category = null, brand = null, item = null) {
        // rate 20% = 0.20, 
        // discount rate is 1 - 0.20 = 0.80
        // item discounted to: original item price * 0.80
        this._discountRate = 1 - rate;
        this._start = new Date(start);
        this._end = new Date(end);
        this._category = category;
        this._brand = brand;
        this._item = item;
        this._isActive = this._checkIfActive();
    }

    /**
     * Check if promotion is currently active
     * @returns {boolean} - True if promotion is active
     * @private
     */
    _checkIfActive() {
        const now = new Date();
        return now >= this._start && now <= this._end;
    }

    /**
     * Applies discount to item
     * @returns {number} - Original price before discount
     */
    applyToItem() {
        if (this._item && this._isActive) {
            const oldPrice = this._item.price;
            this._item.price = this._item.price * this._discountRate;
            console.log(`Applied ${((1 - this._discountRate) * 100).toFixed(1)}% discount to ${this._item.name}`);
            return oldPrice;
        }
        return 0;
    }

    /**
     * Applies discount to brand
     * @param {Array} itemContainer - Array of items to search through
     * @returns {Array} - Array of original prices
     */
    applyToBrand(itemContainer = []) {
        if (this._brand && this._isActive && Array.isArray(itemContainer)) {
            const brandItems = itemContainer.filter(item => 
                item.brand && item.brand.toLowerCase() === this._brand.toLowerCase()
            );
            const oldPrices = [];
            
            for (const item of brandItems) {
                const oldPrice = item.price;
                item.price = item.price * this._discountRate;
                oldPrices.push(oldPrice);
                console.log(`Applied ${((1 - this._discountRate) * 100).toFixed(1)}% discount to ${item.name}`);
            }
            
            return oldPrices;
        }
        return [];
    }

    /**
     * Applies discount to category
     * @param {Array} itemContainer - Array of items to search through
     * @returns {Array} - Array of original prices
     */
    applyToCategory(itemContainer = []) {
        if (this._category && this._isActive && Array.isArray(itemContainer)) {
            const categoryItems = itemContainer.filter(item => 
                item.category && item.category.toLowerCase() === this._category.toLowerCase()
            );
            const oldPrices = [];
            
            for (const item of categoryItems) {
                const oldPrice = item.price;
                item.price = item.price * this._discountRate;
                oldPrices.push(oldPrice);
                console.log(`Applied ${((1 - this._discountRate) * 100).toFixed(1)}% discount to ${item.name}`);
            }
            
            return oldPrices;
        }
        return [];
    }

    /**
     * Applies discount to all items
     * @param {Array} itemContainer - Array of items to search through
     * @returns {Array} - Array of original prices
     */
    applyToAll(itemContainer = []) {
        if (this._isActive && Array.isArray(itemContainer)) {
            const oldPrices = [];
            
            for (const item of itemContainer) {
                const oldPrice = item.price;
                item.price = item.price * this._discountRate;
                oldPrices.push(oldPrice);
                console.log(`Applied ${((1 - this._discountRate) * 100).toFixed(1)}% discount to ${item.name}`);
            }
            
            return oldPrices;
        }
        return [];
    }

    /**
     * Remove discount from item
     * @param {number} originalPrice - Original price to restore
     * @returns {boolean} - True if discount was removed
     */
    removeFromItem(originalPrice) {
        if (this._item && originalPrice > 0) {
            this._item.price = originalPrice;
            console.log(`Removed discount from ${this._item.name}`);
            return true;
        }
        return false;
    }

    /**
     * Remove discount from brand
     * @param {Array} itemContainer - Array of items to search through
     * @param {Array} originalPrices - Array of original prices
     * @returns {boolean} - True if discounts were removed
     */
    removeFromBrand(itemContainer = [], originalPrices = []) {
        if (this._brand && Array.isArray(itemContainer) && Array.isArray(originalPrices)) {
            const brandItems = itemContainer.filter(item => 
                item.brand && item.brand.toLowerCase() === this._brand.toLowerCase()
            );
            
            for (let i = 0; i < brandItems.length && i < originalPrices.length; i++) {
                brandItems[i].price = originalPrices[i];
                console.log(`Removed discount from ${brandItems[i].name}`);
            }
            
            return true;
        }
        return false;
    }

    /**
     * Remove discount from category
     * @param {Array} itemContainer - Array of items to search through
     * @param {Array} originalPrices - Array of original prices
     * @returns {boolean} - True if discounts were removed
     */
    removeFromCategory(itemContainer = [], originalPrices = []) {
        if (this._category && Array.isArray(itemContainer) && Array.isArray(originalPrices)) {
            const categoryItems = itemContainer.filter(item => 
                item.category && item.category.toLowerCase() === this._category.toLowerCase()
            );
            
            for (let i = 0; i < categoryItems.length && i < originalPrices.length; i++) {
                categoryItems[i].price = originalPrices[i];
                console.log(`Removed discount from ${categoryItems[i].name}`);
            }
            
            return true;
        }
        return false;
    }

    /**
     * Remove discount from all items
     * @param {Array} itemContainer - Array of items to search through
     * @param {Array} originalPrices - Array of original prices
     * @returns {boolean} - True if discounts were removed
     */
    removeFromAll(itemContainer = [], originalPrices = []) {
        if (Array.isArray(itemContainer) && Array.isArray(originalPrices)) {
            for (let i = 0; i < itemContainer.length && i < originalPrices.length; i++) {
                itemContainer[i].price = originalPrices[i];
                console.log(`Removed discount from ${itemContainer[i].name}`);
            }
            
            return true;
        }
        return false;
    }

    /**
     * Get discount rate
     * @returns {number} - The discount rate
     */
    get discountRate() {
        return this._discountRate;
    }

    /**
     * Get discount percentage
     * @returns {number} - The discount percentage
     */
    get discountPercentage() {
        return (1 - this._discountRate) * 100;
    }

    /**
     * Get start date
     * @returns {Date} - The start date
     */
    get start() {
        return this._start;
    }

    /**
     * Get end date
     * @returns {Date} - The end date
     */
    get end() {
        return this._end;
    }

    /**
     * Get category
     * @returns {string|null} - The category
     */
    get category() {
        return this._category;
    }

    /**
     * Get brand
     * @returns {string|null} - The brand
     */
    get brand() {
        return this._brand;
    }

    /**
     * Get item
     * @returns {Object|null} - The item
     */
    get item() {
        return this._item;
    }

    /**
     * Check if promotion is active
     * @returns {boolean} - True if promotion is active
     */
    isActive() {
        this._isActive = this._checkIfActive();
        return this._isActive;
    }

    /**
     * Check if promotion has expired
     * @returns {boolean} - True if promotion has expired
     */
    isExpired() {
        const now = new Date();
        return now > this._end;
    }

    /**
     * Check if promotion hasn't started yet
     * @returns {boolean} - True if promotion hasn't started
     */
    isPending() {
        const now = new Date();
        return now < this._start;
    }

    /**
     * Get promotion details
     * @returns {Object} - Promotion details
     */
    getDetails() {
        return {
            discountRate: this._discountRate,
            discountPercentage: this.discountPercentage,
            start: this._start,
            end: this._end,
            category: this._category,
            brand: this._brand,
            item: this._item ? this._item.name : null,
            isActive: this.isActive(),
            isExpired: this.isExpired(),
            isPending: this.isPending()
        };
    }

    /**
     * Get promotion summary
     * @returns {Object} - Promotion summary
     */
    getSummary() {
        return {
            discountPercentage: this.discountPercentage.toFixed(1) + '%',
            start: this._start.toLocaleDateString(),
            end: this._end.toLocaleDateString(),
            target: this._item ? 'Item: ' + this._item.name : 
                   this._brand ? 'Brand: ' + this._brand : 
                   this._category ? 'Category: ' + this._category : 'All Items',
            status: this.isActive() ? 'Active' : 
                   this.isExpired() ? 'Expired' : 'Pending'
        };
    }

    /**
     * Calculate discounted price for a given original price
     * @param {number} originalPrice - Original price
     * @returns {number} - Discounted price
     */
    calculateDiscountedPrice(originalPrice) {
        return originalPrice * this._discountRate;
    }

    /**
     * Calculate savings amount for a given original price
     * @param {number} originalPrice - Original price
     * @returns {number} - Savings amount
     */
    calculateSavings(originalPrice) {
        return originalPrice * (1 - this._discountRate);
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Promotion;
}
