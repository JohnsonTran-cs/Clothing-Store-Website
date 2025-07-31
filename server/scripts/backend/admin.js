const fs = require('fs');
const path = require('path');
const Item = require('./item.js');
const Promotion = require('./promotion.js');

class Admin {
    constructor() {
        this.itemsPath = path.join(__dirname, '../../data/items/items.json');
        this.promotionsPath = path.join(__dirname, '../../data/promotions/promotions.json');
    }
    
    generateSKU() {
        try {
            const items = JSON.parse(fs.readFileSync(this.itemsPath, 'utf8'));
            const nextNumber = items.length;
            return `SKU-00000-00000-${String(nextNumber).padStart(5, '0')}`;
        } catch (error) {
            return 'SKU-00000-00000-00000';
        }
    }

    generatePromotionId() {
        try {
            const promotions = JSON.parse(fs.readFileSync(this.promotionsPath, 'utf8'));
            const nextNumber = promotions.length;
            return `PRM-00000-00000-${String(nextNumber).padStart(5, '0')}`;
        } catch (error) {
            return 'PRM-00000-00000-00000';
        }
    }

    async createItem(formData) {
        try {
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

                
            cleanItemData.SKU = this.generateSKU();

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

            const validation = item.isValid();
            if (!validation.valid) {
                return {
                    success: false,
                    error: validation.error
                };
            }

            const itemJSON = item.toJSON();

            let items = [];
            try {
                const fileContent = fs.readFileSync(this.itemsPath, 'utf8');
                items = JSON.parse(fileContent);
            } catch (error) {
                items = [];
            }

            items.push(itemJSON);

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

    async createPromotion(formData) {
        try {
            const cleanPromotionData = { ...formData };
            cleanPromotionData.promotionId = this.generatePromotionId();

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

            const validation = promotion.isValid();
            if (!validation.valid) {
                return {
                    success: false,
                    error: validation.error
                };
            }

            const promotionJSON = promotion.toJSON();

            let promotions = [];
            try {
                const fileContent = fs.readFileSync(this.promotionsPath, 'utf8');
                promotions = JSON.parse(fileContent);
            } catch (error) {
                promotions = [];
            }

            promotions.push(promotionJSON);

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

            const updatedItemData = { ...items[itemIndex], ...updateData };
            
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
            
            const validation = updatedItem.isValid();
            if (!validation.valid) {
                return {
                    success: false,
                    error: validation.error
                };
            }

            items[itemIndex] = updatedItem.toJSON();
            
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

            const updatedPromotionData = { ...promotions[promotionIndex], ...updateData };
            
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
            
            const validation = updatedPromotion.isValid();
            if (!validation.valid) {
                return {
                    success: false,
                    error: validation.error
                };
            }

            promotions[promotionIndex] = updatedPromotion.toJSON();
            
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

            items.splice(itemIndex, 1);
            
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

            promotions.splice(promotionIndex, 1);
            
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