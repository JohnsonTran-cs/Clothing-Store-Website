const fs = require('fs');
const path = require('path');
const Item = require('./item.js');
const Promotion = require('./promotion.js');

class Admin {
    constructor() {
        this.itemsPath = path.join(__dirname, '../../data/items/items.json');
        this.promotionsPath = path.join(__dirname, '../../data/promotions/promotions.json');
    }
    
    // Generate sequential SKU
    generateSKU() {
        try {
            const items = JSON.parse(fs.readFileSync(this.itemsPath, 'utf8'));
            const nextNumber = items.length;
            return `SKU-00000-00000-${String(nextNumber).padStart(5, '0')}`;
        } catch (error) {
            return 'SKU-00000-00000-00000';
        }
    }

    // Generate sequential Promotion ID
    generatePromotionId() {
        try {
            const promotions = JSON.parse(fs.readFileSync(this.promotionsPath, 'utf8'));
            const nextNumber = promotions.length;
            return `PRM-00000-00000-${String(nextNumber).padStart(5, '0')}`;
        } catch (error) {
            return 'PRM-00000-00000-00000';
        }
    }

    // Create a new item
    async createItem(formData) {
        try {
            // Parse JSON strings if they exist, or use the data as-is if it's already an object
            const cleanItemData = { ...formData };
            
            if (formData.Images) {
                if (typeof formData.Images === 'string') {
                    try {
                        cleanItemData.Images = JSON.parse(formData.Images);
                    } catch (e) {
                        cleanItemData.Images = [];
                    }
                } else if (!Array.isArray(formData.Images)) {
                    cleanItemData.Images = [];
                }
            } else {
                cleanItemData.Images = [];
            }
            
            if (formData.SizesQuantity) {
                if (typeof formData.SizesQuantity === 'string') {
                    try {
                        cleanItemData.SizesQuantity = JSON.parse(formData.SizesQuantity);
                    } catch (e) {
                        cleanItemData.SizesQuantity = {};
                    }
                } else if (typeof formData.SizesQuantity !== 'object' || formData.SizesQuantity === null) {
                    cleanItemData.SizesQuantity = {};
                }
            } else {
                cleanItemData.SizesQuantity = {};
            }

            // Generate SKU and add it to the data
            cleanItemData.SKU = this.generateSKU();

            // Create Item instance with individual parameters
            const item = new Item(
                cleanItemData.SKU,
                cleanItemData.ProductName,
                cleanItemData.Brand,
                cleanItemData.Category,
                cleanItemData.Price,
                cleanItemData.Description,
                cleanItemData.SizesQuantity,
                cleanItemData.Images,
                cleanItemData.Demographic,
                cleanItemData.Color
            );

            // Validate the item data
            const validation = item.isValid();
            if (!validation.valid) {
                return {
                    success: false,
                    error: validation.error
                };
            }

            // Convert item to JSON format
            const itemJSON = item.toJSON();

            // Read existing items
            let items = [];
            try {
                const fileContent = fs.readFileSync(this.itemsPath, 'utf8');
                items = JSON.parse(fileContent);
            } catch (error) {
                items = [];
            }

            // Add new item to array
            items.push(itemJSON);

            // Write back to file
            fs.writeFileSync(this.itemsPath, JSON.stringify(items, null, 2));

            return {
                success: true,
                message: 'Item created successfully',
                item: itemJSON
            };

        } catch (error) {
            return {
                success: false,
                error: error.message || 'Failed to create item'
            };
        }
    }

    // Create a new promotion
    async createPromotion(formData) {
        try {
            // Generate Promotion ID and add it to the data
            const cleanPromotionData = { ...formData };
            cleanPromotionData.promotionId = this.generatePromotionId();

            // Create Promotion instance with individual parameters
            const promotion = new Promotion(
                cleanPromotionData.promotionId,
                cleanPromotionData.name,
                cleanPromotionData.type,
                cleanPromotionData.start,
                cleanPromotionData.startTime,
                cleanPromotionData.end,
                cleanPromotionData.endTime,
                cleanPromotionData.rate,
                cleanPromotionData.target
            );

            // Validate the promotion data
            const validation = promotion.isValid();
            if (!validation.valid) {
                return {
                    success: false,
                    error: validation.error
                };
            }

            // Convert promotion to JSON format
            const promotionJSON = promotion.toJSON();

            // Read existing promotions
            let promotions = [];
            try {
                const fileContent = fs.readFileSync(this.promotionsPath, 'utf8');
                promotions = JSON.parse(fileContent);
            } catch (error) {
                promotions = [];
            }

            // Add new promotion to array
            promotions.push(promotionJSON);

            // Write back to file
            fs.writeFileSync(this.promotionsPath, JSON.stringify(promotions, null, 2));

            return {
                success: true,
                message: 'Promotion created successfully',
                promotion: promotionJSON
            };

        } catch (error) {
            return {
                success: false,
                error: error.message || 'Failed to create promotion'
            };
        }
    }

    // Read item by SKU
    readItem(sku) {
        try {
            const fileContent = fs.readFileSync(this.itemsPath, 'utf8');
            const items = JSON.parse(fileContent);
            const item = items.find(item => item.SKU === sku);
            
            if (!item) {
                return {
                    success: false,
                    error: 'Item not found'
                };
            }

            return {
                success: true,
                item: item
            };
        } catch (error) {
            return {
                success: false,
                error: error.message || 'Failed to retrieve item'
            };
        }
    }

    // Read promotion by ID
    readPromotion(promotionId) {
        try {
            const fileContent = fs.readFileSync(this.promotionsPath, 'utf8');
            const promotions = JSON.parse(fileContent);
            const promotion = promotions.find(promo => promo.promotionId === promotionId);
            
            if (!promotion) {
                return {
                    success: false,
                    error: 'Promotion not found'
                };
            }

            return {
                success: true,
                promotion: promotion
            };
        } catch (error) {
            return {
                success: false,
                error: error.message || 'Failed to retrieve promotion'
            };
        }
    }

    // Update item
    async updateItem(sku, updateData) {
        try {
            const fileContent = fs.readFileSync(this.itemsPath, 'utf8');
            let items = JSON.parse(fileContent);
            
            const itemIndex = items.findIndex(item => item.SKU === sku);
            if (itemIndex === -1) {
                return {
                    success: false,
                    error: 'Item not found'
                };
            }

            // Merge existing data with update data
            const updatedItemData = { ...items[itemIndex], ...updateData };
            
            // Create new Item instance with updated data
            const updatedItem = new Item(
                updatedItemData.SKU,
                updatedItemData.ProductName,
                updatedItemData.Brand,
                updatedItemData.Category,
                updatedItemData.Price,
                updatedItemData.Description,
                updatedItemData.SizesQuantity,
                updatedItemData.Images,
                updatedItemData.Demographic,
                updatedItemData.Color
            );
            
            // Validate the updated item
            const validation = updatedItem.isValid();
            if (!validation.valid) {
                return {
                    success: false,
                    error: validation.error
                };
            }

            // Update the item in the array
            items[itemIndex] = updatedItem.toJSON();
            
            // Write back to file
            fs.writeFileSync(this.itemsPath, JSON.stringify(items, null, 2));

            return {
                success: true,
                message: 'Item updated successfully',
                item: items[itemIndex]
            };

        } catch (error) {
            return {
                success: false,
                error: error.message || 'Failed to update item'
            };
        }
    }

    // Update promotion
    async updatePromotion(promotionId, updateData) {
        try {
            const fileContent = fs.readFileSync(this.promotionsPath, 'utf8');
            let promotions = JSON.parse(fileContent);
            
            const promotionIndex = promotions.findIndex(promo => promo.promotionId === promotionId);
            if (promotionIndex === -1) {
                return {
                    success: false,
                    error: 'Promotion not found'
                };
            }

            // Merge existing data with update data
            const updatedPromotionData = { ...promotions[promotionIndex], ...updateData };
            
            // Create new Promotion instance with updated data
            const updatedPromotion = new Promotion(
                updatedPromotionData.promotionId,
                updatedPromotionData.name,
                updatedPromotionData.type,
                updatedPromotionData.start,
                updatedPromotionData.startTime,
                updatedPromotionData.end,
                updatedPromotionData.endTime,
                updatedPromotionData.rate,
                updatedPromotionData.target
            );
            
            // Validate the updated promotion
            const validation = updatedPromotion.isValid();
            if (!validation.valid) {
                return {
                    success: false,
                    error: validation.error
                };
            }

            // Update the promotion in the array
            promotions[promotionIndex] = updatedPromotion.toJSON();
            
            // Write back to file
            fs.writeFileSync(this.promotionsPath, JSON.stringify(promotions, null, 2));

            return {
                success: true,
                message: 'Promotion updated successfully',
                promotion: promotions[promotionIndex]
            };

        } catch (error) {
            return {
                success: false,
                error: error.message || 'Failed to update promotion'
            };
        }
    }

    // Delete item
    deleteItem(sku) {
        try {
            const fileContent = fs.readFileSync(this.itemsPath, 'utf8');
            let items = JSON.parse(fileContent);
            
            const itemIndex = items.findIndex(item => item.SKU === sku);
            if (itemIndex === -1) {
                return {
                    success: false,
                    error: 'Item not found'
                };
            }

            // Remove item from array
            items.splice(itemIndex, 1);
            
            // Write back to file
            fs.writeFileSync(this.itemsPath, JSON.stringify(items, null, 2));

            return {
                success: true,
                message: 'Item deleted successfully'
            };

        } catch (error) {
            return {
                success: false,
                error: error.message || 'Failed to delete item'
            };
        }
    }

    // Delete promotion
    deletePromotion(promotionId) {
        try {
            const fileContent = fs.readFileSync(this.promotionsPath, 'utf8');
            let promotions = JSON.parse(fileContent);
            
            const promotionIndex = promotions.findIndex(promo => promo.promotionId === promotionId);
            if (promotionIndex === -1) {
                return {
                    success: false,
                    error: 'Promotion not found'
                };
            }

            // Remove promotion from array
            promotions.splice(promotionIndex, 1);
            
            // Write back to file
            fs.writeFileSync(this.promotionsPath, JSON.stringify(promotions, null, 2));

            return {
                success: true,
                message: 'Promotion deleted successfully'
            };

        } catch (error) {
            return {
                success: false,
                error: error.message || 'Failed to delete promotion'
            };
        }
    }
}

module.exports = Admin; 