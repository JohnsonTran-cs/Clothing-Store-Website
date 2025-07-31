const fs = require('fs');
const path = require('path');
const Payment = require('./payment.js');
const ShoppingCart = require('./shopping-cart.js');
const Admin = require('./admin.js');

class Order {
    constructor() {
        this.ordersPath = path.join(__dirname, '../../data/orders/orders.json');
        this.itemsPath = path.join(__dirname, '../../data/items/items.json');
        this.payment = new Payment();
        this.admin = new Admin();
    }

    getNextOrderId() {
        let orders = [];
        try {
            orders = JSON.parse(fs.readFileSync(this.ordersPath, 'utf8'));
        } catch (e) {}
        if (!orders.length) return 'ORD-00000-00000-00000';
        const lastOrder = orders[orders.length - 1];
        const lastId = lastOrder.OrderID || 'ORD-00000-00000-00000';
        const num = parseInt(lastId.split('-').pop(), 10) + 1;
        return `ORD-00000-00000-${num.toString().padStart(5, '0')}`;
    }

    createOrder(userEmail, paymentInfo, customerInstance) {
        const accounts = customerInstance.readAllAccounts();
        const user = accounts.find(acc => acc.email === userEmail);
        if (!user) return { success: false, error: 'User not found' };
        const cart = user.cart || [];
        if (!cart.length) return { success: false, error: 'Cart is empty' };

        const backendPaymentInfo = customerInstance.getPaymentInfo(userEmail);
        if (!backendPaymentInfo) return { success: false, error: 'No payment info on file' };

        const paymentResult = this.payment.processPayment(backendPaymentInfo);
        if (!paymentResult) return { success: false, error: 'Payment failed' };

        const orderId = this.getNextOrderId();
        const now = new Date();
        const datePlaced = now.toISOString().slice(0, 10);
        const timePlaced = now.toTimeString().slice(0, 8);

        const productsPrice = cart.reduce((sum, item) => sum + (parseFloat(item.Price) || 0) * (item.quantity || 1), 0);
        const shippingPrice = productsPrice > 0 ? 5 : 0;
        const tax = productsPrice * 0.0725;
        const totalPrice = productsPrice + shippingPrice + tax;

        const order = {
            OrderID: orderId,
            CustomerEmail: userEmail,
            ShippingAddress: `${user.shippingAddress?.street || ''}, ${user.shippingAddress?.city || ''}, ${user.shippingAddress?.state || ''}, ${user.shippingAddress?.zip || ''}`,
            BillingAddress: `${user.billingAddress?.street || ''}, ${user.billingAddress?.city || ''}, ${user.billingAddress?.state || ''}, ${user.billingAddress?.zip || ''}`,
            DatePlaced: datePlaced,
            TimePlaced: timePlaced,
            ItemsOrdered: cart,
            ProductsPrice: productsPrice,
            ShippingPrice: shippingPrice,
            Tax: tax,
            TotalPrice: totalPrice,
            Status: 'Processing'
        };

        let orders = [];
        try {
            orders = JSON.parse(fs.readFileSync(this.ordersPath, 'utf8'));
        } catch (e) {}
        orders.push(order);
        fs.writeFileSync(this.ordersPath, JSON.stringify(orders, null, 2));

        customerInstance.addOrderToUser(userEmail, orderId);

        const inventoryResult = this.updateInventory(cart);
        if (!inventoryResult.success) {
            console.error('Failed to update inventory:', inventoryResult.error);
        }

        return { success: true, order };
    }

    updateInventory(cartItems) {
        try {
            const items = JSON.parse(fs.readFileSync(this.itemsPath, 'utf8'));
            
            for (const cartItem of cartItems) {
                const itemIndex = items.findIndex(item => item.SKU === cartItem.SKU);
                if (itemIndex !== -1) {
                    const item = items[itemIndex];
                    const size = cartItem.size;
                    const quantity = cartItem.quantity || 1;
                    
                    if (item.SizesQuantity && item.SizesQuantity[size] !== undefined) {
                        const currentQuantity = item.SizesQuantity[size];
                        if (currentQuantity >= quantity) {
                            item.SizesQuantity[size] = currentQuantity - quantity;
                        } else {
                            return {
                                success: false,
                                error: `Insufficient quantity for ${item.ProductName} in size ${size}`
                            };
                        }
                    } else {
                        return {
                            success: false,
                            error: `Size ${size} not available for ${item.ProductName}`
                        };
                    }
                } else {
                    return {
                        success: false,
                        error: `Item with SKU ${cartItem.SKU} not found`
                    };
                }
            }
                                        
            fs.writeFileSync(this.itemsPath, JSON.stringify(items, null, 2));
            
            return { success: true };
        } catch (error) {
            return {
                success: false,
                error: error.message || 'Failed to update inventory'
            };
        }
    }
}

module.exports = Order;
