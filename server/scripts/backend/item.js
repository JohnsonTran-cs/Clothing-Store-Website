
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
        this.images = images;
        this.demographic = demographic;
        this.color = color;
        this.itemStock = this.calculateTotalStock();
    }

    calculateTotalStock() {
        if (!this.sizesQuantity || typeof this.sizesQuantity !== 'object') {
            return 0;
        }
        return Object.values(this.sizesQuantity).reduce((total, qty) => total + (parseInt(qty) || 0), 0);
    }

    getApplicablePromotion(promotions) {
        if (!Array.isArray(promotions)) {
            return null;
        }

        let bestPromotion = null;
        let highestRate = 0;

        for (const promotion of promotions) {
            if (!promotion.isActive) {
                continue;
            }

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

    calculateDiscountedPrice(promotion) {
        if (!promotion || !promotion.rate) {
            return this.price;
        }

        const discountAmount = (this.price * promotion.rate) / 100;
        return Math.max(0, this.price - discountAmount);
    }

    isValid() {
        if (typeof this.sku !== 'string' || this.sku.trim().length === 0) {
            return { valid: false, error: "SKU must be provided" };
        }
        
        if (typeof this.productName !== 'string' || this.productName.trim().length === 0) {
            return { valid: false, error: "Product name must be a non-empty string" };
        }
        
        if (typeof this.brand !== 'string' || this.brand.trim().length === 0) {
            return { valid: false, error: "Brand must be a non-empty string" };
        }
        
        if (typeof this.category !== 'string' || this.category.trim().length === 0) {
            return { valid: false, error: "Category must be selected" };
        }

        const numPrice = parseFloat(this.price);
        if (isNaN(numPrice)) {
            return { valid: false, error: "Price must be a valid number" };
        }
        if (numPrice < 0) {
            return { valid: false, error: "Price must not be negative" };
        }
        
        if (typeof this.description !== 'string' || this.description.trim().length === 0) {
            return { valid: false, error: "Description must be a non-empty string" };
        }
        
        if (typeof this.demographic !== 'string' || this.demographic.trim().length === 0) {
            return { valid: false, error: "Demographic must be selected" };
        }
        
        if (typeof this.color !== 'string' || this.color.trim().length === 0) {
            return { valid: false, error: "Color must be selected" };
        }
        
        if (typeof this.sizesQuantity !== 'object' || this.sizesQuantity === null) {
            return { valid: false, error: "Quantity per size must be an object" };
        }
        
        if (!Array.isArray(this.images)) {
            return { valid: false, error: "Images must be an array" };
        }
        
        for (let i = 0; i < this.images.length; i++) {
            if (typeof this.images[i] !== 'string' || this.images[i].trim().length === 0) {
                return { valid: false, error: `Image name at index ${i} must be a non-empty string` };
            }
        }
        
        return { valid: true };
    }

    toJSON(promotions = null) {
        const baseJSON = {
            SKU: this.sku,
            ProductName: this.productName,
            Brand: this.brand,
            Category: this.category,
            Price: parseFloat(this.price),
            Description: this.description,
            SizesQuantity: this.sizesQuantity,
            Images: this.images,
            Demographic: this.demographic,
            Color: this.color,
            ItemStock: this.itemStock
        };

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

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Item;
}
