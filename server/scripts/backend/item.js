// Item class - Model for product items
class Item {
    constructor(
        sku = '',
        productName = '',
        brand = '',
        category = '',
        price = 0,
        description = '',
        sizesQuantity = {},
        images = [],
        demographic = '',
        color = '#000000'
    ) {
        this.sku = sku;
        this.productName = productName;
        this.brand = brand;
        this.category = category;
        this.price = price;
        this.description = description;
        this.sizesQuantity = sizesQuantity;
        this.images = images; // Array of image names/strings
        this.demographic = demographic;
        this.color = color;
        this.itemStock = this.calculateTotalStock();
    }

    // Calculate total stock from sizes/quantities
    calculateTotalStock() {
        if (!this.sizesQuantity || typeof this.sizesQuantity !== 'object') {
            return 0;
        }
        return Object.values(this.sizesQuantity).reduce((total, qty) => total + (parseInt(qty) || 0), 0);
    }

    // Check for applicable promotions and return the best one
    getApplicablePromotion(promotions) {
        if (!Array.isArray(promotions)) {
            return null;
        }

        let bestPromotion = null;
        let highestRate = 0;

        for (const promotion of promotions) {
            // Check if promotion is active
            if (!promotion.isActive) {
                continue;
            }

            // Check if promotion applies to this item
            let isApplicable = false;

            if (promotion.type === 'all') {
                isApplicable = true;
            } else if (promotion.type === 'category' && promotion.target === this.category) {
                isApplicable = true;
            } else if (promotion.type === 'brand' && promotion.target === this.brand) {
                isApplicable = true;
            } else if (promotion.type === 'sku' && promotion.target === this.sku) {
                isApplicable = true;
            }

            if (isApplicable && promotion.rate > highestRate) {
                bestPromotion = promotion;
                highestRate = promotion.rate;
            }
        }

        return bestPromotion;
    }

    // Calculate discounted price based on promotion
    calculateDiscountedPrice(promotion) {
        if (!promotion || !promotion.rate) {
            return this.price;
        }

        const discountAmount = (this.price * promotion.rate) / 100;
        return Math.max(0, this.price - discountAmount);
    }

    // Validate all item data
    isValid() {
        // Check if SKU is valid
        if (typeof this.sku !== 'string' || this.sku.trim().length === 0) {
            return { valid: false, error: "SKU must be provided" };
        }
        
        // Check if product name is valid
        if (typeof this.productName !== 'string' || this.productName.trim().length === 0) {
            return { valid: false, error: "Product name must be a non-empty string" };
        }
        
        // Check if brand is valid
        if (typeof this.brand !== 'string' || this.brand.trim().length === 0) {
            return { valid: false, error: "Brand must be a non-empty string" };
        }
        
        // Check if category is valid
        if (typeof this.category !== 'string' || this.category.trim().length === 0) {
            return { valid: false, error: "Category must be selected" };
        }
        
        // Check if price is valid
        const numPrice = parseFloat(this.price);
        if (isNaN(numPrice)) {
            return { valid: false, error: "Price must be a valid number" };
        }
        if (numPrice < 0) {
            return { valid: false, error: "Price must not be negative" };
        }
        
        // Check if description is valid
        if (typeof this.description !== 'string' || this.description.trim().length === 0) {
            return { valid: false, error: "Description must be a non-empty string" };
        }
        
        // Check if demographic is valid
        if (typeof this.demographic !== 'string' || this.demographic.trim().length === 0) {
            return { valid: false, error: "Demographic must be selected" };
        }
        
        // Check if color is valid
        if (typeof this.color !== 'string' || this.color.trim().length === 0) {
            return { valid: false, error: "Color must be selected" };
        }
        
        // Check if sizesQuantity is valid
        if (typeof this.sizesQuantity !== 'object' || this.sizesQuantity === null) {
            return { valid: false, error: "Quantity per size must be an object" };
        }
        
        // Check if images is valid (array of image names/strings)
        if (!Array.isArray(this.images)) {
            return { valid: false, error: "Images must be an array" };
        }
        
        // Validate each image name in the array (only if images are provided)
        for (let i = 0; i < this.images.length; i++) {
            if (typeof this.images[i] !== 'string' || this.images[i].trim().length === 0) {
                return { valid: false, error: `Image name at index ${i} must be a non-empty string` };
            }
        }
        
        return { valid: true };
    }

    // Convert to JSON format for storage with promotion data
    toJSON(promotions = null) {
        const baseJSON = {
            SKU: this.sku,
            ProductName: this.productName,
            Brand: this.brand,
            Category: this.category,
            Price: parseFloat(this.price),
            Description: this.description,
            SizesQuantity: this.sizesQuantity,
            Images: this.images, // Array of image names
            Demographic: this.demographic,
            Color: this.color,
            ItemStock: this.itemStock
        };

        // Add promotion data if promotions are provided
        if (promotions) {
            const applicablePromotion = this.getApplicablePromotion(promotions);
            if (applicablePromotion) {
                baseJSON.OriginalPrice = baseJSON.Price;
                baseJSON.Price = this.calculateDiscountedPrice(applicablePromotion);
                baseJSON.Promotion = {
                    promotionId: applicablePromotion.promotionId,
                    name: applicablePromotion.name,
                    rate: applicablePromotion.rate,
                    type: applicablePromotion.type,
                    target: applicablePromotion.target
                };
                baseJSON.HasPromotion = true;
            } else {
                baseJSON.HasPromotion = false;
            }
        }

        return baseJSON;
    }
}

// Export for Node.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Item;
}
