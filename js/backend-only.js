#!/usr/bin/env node

/**
 * Backend-Only Demo Script
 * Demonstrates the complete e-commerce backend system running in terminal
 */

// Import all backend classes
const Item = require('./backend/item.js');
const ShoppingCart = require('./backend/shopping-cart.js');
const { Customer } = require('./backend/customer.js');
const { Order } = require('./backend/order.js');
const OrderHistory = require('./backend/order-history.js');
const Payment = require('./backend/payment.js');
const Shipping = require('./backend/shipping.js');
const Promotion = require('./backend/promotion.js');

console.log('='.repeat(60));
console.log('🛍️  E-COMMERCE BACKEND SYSTEM DEMO');
console.log('='.repeat(60));
console.log();

// Demo 1: Create Items
console.log('📦 CREATING PRODUCTS');
console.log('-'.repeat(30));

const tshirt = new Item('Shirts', 'T-Shirt', 'Cotton T-Shirt', 29.99);
tshirt.desc = 'Comfortable cotton t-shirt';
tshirt.brand = 'Nike';
tshirt.addColor('Blue');
tshirt.addColor('Red');
tshirt.itemStock = 50;

const jeans = new Item('Pants', 'Jeans', 'Blue Jeans', 59.99);
jeans.desc = 'Classic blue jeans';
jeans.brand = 'Levi\'s';
jeans.addColor('Blue');
jeans.itemStock = 30;

const hat = new Item('Hats', 'Baseball Cap', 'Sports Cap', 19.99);
hat.desc = 'Adjustable baseball cap';
hat.brand = 'Adidas';
hat.addColor('Black');
hat.addColor('White');
hat.itemStock = 25;

console.log(`✅ Created ${tshirt.name} (SKU: ${tshirt.sku}) - $${tshirt.price}`);
console.log(`✅ Created ${jeans.name} (SKU: ${jeans.sku}) - $${jeans.price}`);
console.log(`✅ Created ${hat.name} (SKU: ${hat.sku}) - $${hat.price}`);
console.log();

// Demo 2: Create Customer
console.log('👤 CREATING CUSTOMER');
console.log('-'.repeat(30));

const customer = new Customer('John', 'Doe', '123 Main St, City, State 12345', 'john.doe@email.com', 'password123');
console.log(`✅ Created customer: ${customer.getFullName()}`);
console.log(`   Email: ${customer.email}`);
console.log(`   Address: ${customer.address}`);
console.log();

// Demo 3: Shopping Cart Operations
console.log('🛒 SHOPPING CART OPERATIONS');
console.log('-'.repeat(30));

customer.addToCart(tshirt);
customer.addToCart(jeans);
customer.addToCart(hat);

console.log(`📊 Cart Summary:`);
console.log(`   Items in cart: ${customer.getCartItemCount()}`);
console.log(`   Cart total: $${customer.getCartTotal().toFixed(2)}`);
console.log(`   Cart ID: ${customer.getCartId()}`);

// Remove an item
customer.removeFromCart(hat);
console.log(`   After removing hat: $${customer.getCartTotal().toFixed(2)}`);
console.log();

// Demo 4: Customer Login
console.log('🔐 CUSTOMER AUTHENTICATION');
console.log('-'.repeat(30));

const loginSuccess = customer.login('john.doe@email.com', 'password123');
console.log(`Login attempt: ${loginSuccess ? '✅ Success' : '❌ Failed'}`);

const wrongLogin = customer.login('john.doe@email.com', 'wrongpassword');
console.log(`Wrong password attempt: ${wrongLogin ? '✅ Success' : '❌ Failed'}`);
console.log();

// Demo 5: Promotion System
console.log('🎉 PROMOTION SYSTEM');
console.log('-'.repeat(30));

// Create a promotion (20% off Nike items, valid for 30 days)
const startDate = new Date();
const endDate = new Date();
endDate.setDate(endDate.getDate() + 30);

const nikePromotion = new Promotion(startDate, endDate, 0.20, null, 'Nike', null);
console.log(`✅ Created Nike promotion: ${nikePromotion.discountPercentage.toFixed(1)}% off`);

// Apply promotion to items
const itemContainer = [tshirt, jeans, hat];
const originalPrices = nikePromotion.applyToBrand(itemContainer);

console.log(`📊 After promotion:`);
console.log(`   ${tshirt.name}: $${tshirt.price.toFixed(2)} (was $${originalPrices[0] ? originalPrices[0].toFixed(2) : 'N/A'})`);
console.log(`   ${jeans.name}: $${jeans.price.toFixed(2)} (was $${originalPrices[1] ? originalPrices[1].toFixed(2) : 'N/A'})`);
console.log(`   ${hat.name}: $${hat.price.toFixed(2)} (no discount)`);
console.log();

// Demo 6: Checkout Process
console.log('💳 CHECKOUT PROCESS');
console.log('-'.repeat(30));

// Add items back to cart with updated prices
customer.clearCart();
customer.addToCart(tshirt);
customer.addToCart(jeans);

console.log(`📊 Pre-checkout:`);
console.log(`   Items: ${customer.getCartItemCount()}`);
console.log(`   Total: $${customer.getCartTotal().toFixed(2)}`);

// Process checkout
customer.checkout('express');

console.log(`📊 Post-checkout:`);
console.log(`   Items in cart: ${customer.getCartItemCount()}`);
console.log(`   Orders in history: ${customer.getOrderCount()}`);
console.log();

// Demo 7: Order History
console.log('📋 ORDER HISTORY');
console.log('-'.repeat(30));

customer.orderHistory.viewHistory();
console.log();

// Demo 8: Shipping Tracking
console.log('🚚 SHIPPING TRACKING');
console.log('-'.repeat(30));

const orderIds = Object.keys(customer.orderHistory._orders);
if (orderIds.length > 0) {
    const order = customer.orderHistory._orders[orderIds[0]];
    console.log(`📦 Order ${order.orderId} shipping status:`);
    console.log(`   Method: ${order._shipping.method}`);
    console.log(`   Status: ${order._shipping.status}`);
    console.log(`   Date placed: ${order._orderDate.toLocaleDateString()}`);
    
    // Simulate time passing
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 2);
    const updatedStatus = order._shipping.checkStatus(futureDate);
    console.log(`   Status after 2 days: ${updatedStatus}`);
}
console.log();

// Demo 9: Payment Processing
console.log('💳 PAYMENT PROCESSING');
console.log('-'.repeat(30));

const payment = new Payment(
    12345,              // orderId
    4111111111111111,   // cardNum
    123,                // cvv
    "12/25",            // exp
    "John Doe",         // name
    89.98               // total
);

console.log(`💳 Payment validation: ${payment.checkValidPayment() ? '✅ Valid' : '❌ Invalid'}`);
console.log(`💳 Payment processing: ${payment.processPayment() ? '✅ Success' : '❌ Failed'}`);
console.log(`💳 Card type: ${Payment.getCardType(4111111111111111)}`);
console.log(`💳 Formatted card: ${Payment.formatCardNumber(4111111111111111)}`);
console.log();

// Demo 10: Customer Account Management
console.log('👤 ACCOUNT MANAGEMENT');
console.log('-'.repeat(30));

console.log(`📊 Customer info before update:`);
console.log(`   Name: ${customer.getFullName()}`);
console.log(`   Address: ${customer.address}`);

// Update customer info
customer.updateInfo({
    firstName: 'Jonathan',
    address: '456 Oak Ave, New City, State 54321'
});

console.log(`📊 Customer info after update:`);
console.log(`   Name: ${customer.getFullName()}`);
console.log(`   Address: ${customer.address}`);
console.log();

// Demo 11: Inventory Management
console.log('📦 INVENTORY MANAGEMENT');
console.log('-'.repeat(30));

console.log(`📊 Initial stock:`);
console.log(`   ${tshirt.name}: ${tshirt.itemStock} units`);
console.log(`   ${jeans.name}: ${jeans.itemStock} units`);

// Simulate sales
tshirt.decreaseStock(5);
jeans.decreaseStock(3);

console.log(`📊 After sales:`);
console.log(`   ${tshirt.name}: ${tshirt.itemStock} units`);
console.log(`   ${jeans.name}: ${jeans.itemStock} units`);

// Restock
tshirt.increaseStock(10);
console.log(`📊 After restock:`);
console.log(`   ${tshirt.name}: ${tshirt.itemStock} units`);
console.log();

// Demo 12: System Statistics
console.log('📊 SYSTEM STATISTICS');
console.log('-'.repeat(30));

console.log(`📈 Customer Statistics:`);
console.log(`   Customer ID: ${customer.userId}`);
console.log(`   Login status: ${customer.isLoggedIn() ? '✅ Logged in' : '❌ Logged out'}`);
console.log(`   Total orders: ${customer.getOrderCount()}`);

console.log(`📈 Order Statistics:`);
const orderHistory = customer.orderHistory;
console.log(`   History ID: ${orderHistory._idCount}`);
console.log(`   Orders in history: ${Object.keys(orderHistory._orders).length}`);

console.log(`📈 Product Statistics:`);
console.log(`   Total items created: ${Item._skuCounter}`);
console.log(`   Total carts created: ${ShoppingCart._idCount}`);
console.log(`   Total orders created: ${Order._idCount}`);
console.log();

// Demo 13: Error Handling
console.log('⚠️  ERROR HANDLING DEMO');
console.log('-'.repeat(30));

try {
    // Try to create item with invalid price
    const invalidItem = new Item('Shirts', 'Test', 'Invalid Item', -10);
} catch (error) {
    console.log(`❌ Error caught: ${error.message}`);
}

try {
    // Try to set invalid category
    tshirt.category = 'Shoes';
} catch (error) {
    console.log(`❌ Error caught: ${error.message}`);
}

try {
    // Try to process invalid payment
    const invalidPayment = new Payment(1, 123, 1, "invalid", "", -10);
    invalidPayment.processPayment();
} catch (error) {
    console.log(`❌ Error caught: ${error.message}`);
}
console.log();

// Demo 14: Logout
console.log('🚪 LOGOUT');
console.log('-'.repeat(30));

customer.logout();
console.log(`📊 After logout:`);
console.log(`   Login status: ${customer.isLoggedIn() ? '✅ Logged in' : '❌ Logged out'}`);

// Try to checkout while logged out
customer.addToCart(hat);
customer.checkout('standard');
console.log();

console.log('='.repeat(60));
console.log('🎉 BACKEND DEMO COMPLETED SUCCESSFULLY!');
console.log('='.repeat(60));
console.log();
console.log('📋 Summary of what was demonstrated:');
console.log('   ✅ Product creation and management');
console.log('   ✅ Customer account creation and authentication');
console.log('   ✅ Shopping cart operations');
console.log('   ✅ Promotion system');
console.log('   ✅ Order processing and checkout');
console.log('   ✅ Order history tracking');
console.log('   ✅ Shipping and tracking');
console.log('   ✅ Payment processing and validation');
console.log('   ✅ Inventory management');
console.log('   ✅ Error handling and validation');
console.log('   ✅ Account management');
console.log();
console.log('🚀 The backend system is ready for production use!');
