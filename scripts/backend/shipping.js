/**
 * Shipping class for shipping
 * JavaScript implementation of the Python Shipping class
 */

class Shipping {
    static _idCount = 0;

    constructor(method = "general", shipDate = null) {
        this.shippingMethod = method;
        Shipping._idCount += 1;
        this._idCount = Shipping._idCount;
        this._cost = 0;
        this._datePlaced = shipDate ? new Date(shipDate) : null;
        this._status = "processing";  // Initial status
    }

    /**
     * Calculates shipping cost based on method
     */
    calculateCost() {
        const shippingRates = {
            "general": 5.00,
            "express": 10.00,
            "overnight": 20.00
        };
        // Use default cost if method is unknown
        this._cost = shippingRates[this.shippingMethod] || 5.00;
    }

    /**
     * Updates shipping status based on how many days have passed since ship_date
     * @param {Date|string} dateToday - Current date
     * @returns {string} - Updated status
     */
    checkStatus(dateToday) {
        // Do nothing if shipping date isn't given
        if (this._datePlaced === null) {
            return this._status;
        }
        if (this._status === "canceled") {
            return this._status;  // Do nothing
        }

        const today = new Date(dateToday);
        const shipDate = new Date(this._datePlaced);
        
        // Calculate days passed
        const timeDiff = today.getTime() - shipDate.getTime();
        const daysPassed = Math.floor(timeDiff / (1000 * 3600 * 24));

        if (daysPassed >= 2) {
            this._status = "arrived";
        } else if (daysPassed >= 1) {
            this._status = "shipped";
        } else {
            this._status = "processing";
        }

        return this._status;
    }

    /**
     * Get shipping cost
     * @returns {number} - The shipping cost
     */
    get cost() {
        return this._cost;
    }

    /**
     * Get shipping ID
     * @returns {number} - The shipping ID
     */
    get idCount() {
        return this._idCount;
    }

    /**
     * Get date placed
     * @returns {Date|null} - The date placed
     */
    get datePlaced() {
        return this._datePlaced;
    }

    /**
     * Set date placed
     * @param {Date|string} datePlaced - The date to set
     */
    set datePlaced(datePlaced) {
        this._datePlaced = datePlaced ? new Date(datePlaced) : null;
    }

    /**
     * Get shipping status
     * @returns {string} - The shipping status
     */
    get status() {
        return this._status;
    }

    /**
     * Set shipping status
     * @param {string} status - The status to set
     */
    set status(status) {
        this._status = status;
    }

    /**
     * Get shipping method
     * @returns {string} - The shipping method
     */
    get method() {
        return this.shippingMethod;
    }

    /**
     * Set shipping method
     * @param {string} method - The method to set
     */
    set method(method) {
        this.shippingMethod = method;
        // Recalculate cost when method changes
        this.calculateCost();
    }

    /**
     * Get estimated delivery date
     * @returns {Date|null} - Estimated delivery date
     */
    getEstimatedDeliveryDate() {
        if (!this._datePlaced) {
            return null;
        }

        const deliveryDays = {
            "general": 5,
            "express": 2,
            "overnight": 1
        };

        const days = deliveryDays[this.shippingMethod] || 5;
        const deliveryDate = new Date(this._datePlaced);
        deliveryDate.setDate(deliveryDate.getDate() + days);
        
        return deliveryDate;
    }

    /**
     * Check if shipping is delivered
     * @returns {boolean} - True if delivered
     */
    isDelivered() {
        return this._status === "arrived";
    }

    /**
     * Check if shipping is in transit
     * @returns {boolean} - True if in transit
     */
    isInTransit() {
        return this._status === "shipped";
    }

    /**
     * Check if shipping is processing
     * @returns {boolean} - True if processing
     */
    isProcessing() {
        return this._status === "processing";
    }

    /**
     * Check if shipping is canceled
     * @returns {boolean} - True if canceled
     */
    isCanceled() {
        return this._status === "canceled";
    }

    /**
     * Cancel shipping
     */
    cancel() {
        this._status = "canceled";
    }

    /**
     * Get shipping details
     * @returns {Object} - Shipping details
     */
    getDetails() {
        return {
            id: this._idCount,
            method: this.shippingMethod,
            cost: this._cost,
            status: this._status,
            datePlaced: this._datePlaced,
            estimatedDelivery: this.getEstimatedDeliveryDate()
        };
    }

    /**
     * Get shipping summary
     * @returns {Object} - Shipping summary
     */
    getSummary() {
        return {
            method: this.shippingMethod,
            cost: `$${this._cost.toFixed(2)}`,
            status: this._status,
            datePlaced: this._datePlaced ? this._datePlaced.toLocaleDateString() : 'Not set',
            estimatedDelivery: this.getEstimatedDeliveryDate() ? 
                this.getEstimatedDeliveryDate().toLocaleDateString() : 'Not available'
        };
    }

    /**
     * Get shipping cost for a specific method
     * @param {string} method - The shipping method
     * @returns {number} - The shipping cost
     */
    static getShippingCost(method) {
        const shippingRates = {
            "general": 5.00,
            "express": 10.00,
            "overnight": 20.00
        };
        return shippingRates[method] || 5.00;
    }

    /**
     * Get available shipping methods
     * @returns {Array} - Array of available shipping methods
     */
    static getAvailableMethods() {
        return ["general", "express", "overnight"];
    }

    /**
     * Get delivery time for a method
     * @param {string} method - The shipping method
     * @returns {number} - Delivery time in days
     */
    static getDeliveryTime(method) {
        const deliveryTimes = {
            "general": 5,
            "express": 2,
            "overnight": 1
        };
        return deliveryTimes[method] || 5;
    }

    /**
     * Format shipping status for display
     * @param {string} status - The status to format
     * @returns {string} - Formatted status
     */
    static formatStatus(status) {
        const statusMap = {
            "processing": "Processing",
            "shipped": "Shipped",
            "arrived": "Delivered",
            "canceled": "Canceled"
        };
        return statusMap[status] || status;
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Shipping;
}
