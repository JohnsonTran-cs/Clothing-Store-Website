/**
 * Item class for creating clothes
 * JavaScript implementation of the Python Item class
 */

class Item {
    static _skuCounter = 0;

    constructor(category, type, name, price) {
        Item._skuCounter += 1;
        this._sku = Item._skuCounter;
        this._category = category;   // Ex: Pants, Shirts, Hats
        this._itemType = type;       // Ex: Pants -> Jeans, Shorts, Sweats
        this._name = name;           // Name of Item
        this._price = this._validatePrice(price); // Price of Item
        this._desc = "N/A";          // Description of Item
        this._itemStock = 0;
        this._brand = "";
        this._color = [];
        this._demographics = [];
        this._images = [];
    }

    /**
     * Validates and converts price to a proper number
     * @param {number|string} price - The price to validate
     * @returns {number} - Validated price
     * @throws {TypeError} - If price is not a valid number
     * @throws {Error} - If price is negative
     */
    _validatePrice(price) {
        const numPrice = parseFloat(price);
        if (isNaN(numPrice)) {
            throw new TypeError("price must be a number (int, float, or string convertible to number)");
        }
        if (numPrice < 0) {
            throw new Error("price must not be a negative number");
        }
        // Return price rounded to 2 decimal places for currency precision
        return Math.round(numPrice * 100) / 100;
    }

    /**
     * Getter for category
     * @returns {string} - The item category
     */
    get category() {
        return this._category;
    }

    /**
     * Setter for category
     * @param {string} category - The category to set
     * @throws {TypeError} - If category is not a string
     * @throws {Error} - If category is empty or invalid
     */
    set category(category) {
        if (typeof category !== 'string') {
            throw new TypeError("category must be a string");
        }
        if (category.length === 0) {
            throw new Error("category must include at least one character");
        }
        if (['Pants', 'Shirts', 'Hats'].includes(category)) {
            this._category = category;
        } else {
            throw new Error("category must be Pants, Shirts, or Hats");
        }
    }

    /**
     * Getter for item type
     * @returns {string} - The item type
     */
    get itemType() {
        return this._itemType;
    }

    /**
     * Setter for item type
     * @param {string} itemType - The item type to set
     * @throws {TypeError} - If item type is not a string
     * @throws {Error} - If item type is empty
     */
    set itemType(itemType) {
        if (typeof itemType !== 'string') {
            throw new TypeError("item type must be a string");
        }
        if (itemType.length === 0) {
            throw new Error("item type must include at least one character");
        }
        this._itemType = itemType;
    }

    /**
     * Getter for name
     * @returns {string} - The item name
     */
    get name() {
        return this._name;
    }

    /**
     * Setter for name
     * @param {string} name - The name to set
     * @throws {TypeError} - If name is not a string
     * @throws {Error} - If name is empty
     */
    set name(name) {
        if (typeof name !== 'string') {
            throw new TypeError("name must be a string");
        }
        if (name.length === 0) {
            throw new Error("name must include at least one character");
        }
        this._name = name;
    }

    /**
     * Getter for price
     * @returns {number} - The item price
     */
    get price() {
        return this._price;
    }

    /**
     * Setter for price
     * @param {number|string} price - The price to set
     * @throws {TypeError} - If price is not a valid number
     * @throws {Error} - If price is negative
     */
    set price(price) {
        this._price = this._validatePrice(price);
    }

    /**
     * Getter for description
     * @returns {string} - The item description
     */
    get desc() {
        return this._desc;
    }

    /**
     * Setter for description
     * @param {string} desc - The description to set
     * @throws {TypeError} - If description is not a string
     * @throws {Error} - If description is empty
     */
    set desc(desc) {
        if (typeof desc !== 'string') {
            throw new TypeError("desc must be a string");
        }
        if (desc.length === 0) {
            throw new Error("desc must include at least one character");
        }
        this._desc = desc;
    }

    /**
     * Getter for SKU
     * @returns {number} - The item SKU
     */
    get sku() {
        return this._sku;
    }

    /**
     * Getter for item stock
     * @returns {number} - The item stock
     */
    get itemStock() {
        return this._itemStock;
    }

    /**
     * Setter for item stock
     * @param {number} stock - The stock to set
     */
    set itemStock(stock) {
        this._itemStock = Math.max(0, parseInt(stock) || 0);
    }

    /**
     * Getter for brand
     * @returns {string} - The item brand
     */
    get brand() {
        return this._brand;
    }

    /**
     * Setter for brand
     * @param {string} brand - The brand to set
     */
    set brand(brand) {
        this._brand = brand || "";
    }

    /**
     * Getter for colors
     * @returns {Array} - The item colors
     */
    get color() {
        return [...this._color]; // Return a copy to prevent direct modification
    }

    /**
     * Setter for colors
     * @param {Array} colors - The colors to set
     */
    set color(colors) {
        this._color = Array.isArray(colors) ? [...colors] : [];
    }

    /**
     * Add a color to the item
     * @param {string} color - The color to add
     */
    addColor(color) {
        if (color && !this._color.includes(color)) {
            this._color.push(color);
        }
    }

    /**
     * Remove a color from the item
     * @param {string} color - The color to remove
     */
    removeColor(color) {
        const index = this._color.indexOf(color);
        if (index !== -1) {
            this._color.splice(index, 1);
        }
    }

    /**
     * Getter for demographics
     * @returns {Array} - The item demographics
     */
    get demographics() {
        return [...this._demographics]; // Return a copy to prevent direct modification
    }

    /**
     * Setter for demographics
     * @param {Array} demographics - The demographics to set
     */
    set demographics(demographics) {
        this._demographics = Array.isArray(demographics) ? [...demographics] : [];
    }

    /**
     * Getter for images
     * @returns {Array} - The item images
     */
    get images() {
        return [...this._images]; // Return a copy to prevent direct modification
    }

    /**
     * Setter for images
     * @param {Array} images - The images to set
     */
    set images(images) {
        this._images = Array.isArray(images) ? [...images] : [];
    }

    /**
     * Add an image to the item
     * @param {string} image - The image URL/path to add
     */
    addImage(image) {
        if (image && !this._images.includes(image)) {
            this._images.push(image);
        }
    }

    /**
     * Remove an image from the item
     * @param {string} image - The image URL/path to remove
     */
    removeImage(image) {
        const index = this._images.indexOf(image);
        if (index !== -1) {
            this._images.splice(index, 1);
        }
    }

    /**
     * Get item details as an object
     * @returns {Object} - Object containing all item details
     */
    getDetails() {
        return {
            sku: this._sku,
            category: this._category,
            itemType: this._itemType,
            name: this._name,
            price: this._price,
            desc: this._desc,
            itemStock: this._itemStock,
            brand: this._brand,
            color: [...this._color],
            demographics: [...this._demographics],
            images: [...this._images]
        };
    }

    /**
     * Check if item is in stock
     * @returns {boolean} - True if item has stock, false otherwise
     */
    isInStock() {
        return this._itemStock > 0;
    }

    /**
     * Decrease stock by specified amount
     * @param {number} amount - Amount to decrease stock by
     * @returns {boolean} - True if successful, false if insufficient stock
     */
    decreaseStock(amount = 1) {
        if (this._itemStock >= amount) {
            this._itemStock -= amount;
            return true;
        }
        return false;
    }

    /**
     * Increase stock by specified amount
     * @param {number} amount - Amount to increase stock by
     */
    increaseStock(amount = 1) {
        this._itemStock += Math.max(0, amount);
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Item;
}
