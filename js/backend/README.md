# Backend JavaScript Files

This directory contains the JavaScript implementations of the Python classes for the e-commerce system.

## File Structure

### Core Classes
- **`item.js`** - Item class for creating clothes/products
- **`shopping-cart.js`** - ShoppingCart class for managing cart items
- **`customer.js`** - Customer class for user management
- **`order.js`** - Order class for order processing
- **`order-history.js`** - OrderHistory class for order tracking
- **`payment.js`** - Payment class for payment processing
- **`shipping.js`** - Shipping class for shipping management
- **`promotion.js`** - Promotion class for discount management

## Dependencies

### File Dependencies
```
shopping-cart.js
    ↓ (no dependencies)
    
item.js
    ↓ (no dependencies)
    
payment.js
    ↓ (no dependencies)
    
shipping.js
    ↓ (no dependencies)
    
order.js
    ↓ depends on: payment.js, shipping.js
    
order-history.js
    ↓ depends on: order.js
    
customer.js
    ↓ depends on: shopping-cart.js, order.js, order-history.js
    
promotion.js
    ↓ depends on: item.js
```

## Loading Order

For browser environments, load the files in this order:

```html
<!-- 1. Independent classes (no dependencies) -->
<script src="js/backend/item.js"></script>
<script src="js/backend/shopping-cart.js"></script>
<script src="js/backend/payment.js"></script>
<script src="js/backend/shipping.js"></script>

<!-- 2. Classes with dependencies -->
<script src="js/backend/order.js"></script>
<script src="js/backend/order-history.js"></script>
<script src="js/backend/customer.js"></script>
<script src="js/backend/promotion.js"></script>
```

## Class Relationships

### Customer
- Uses `ShoppingCart` for cart management
- Uses `Order` for order processing
- Uses `OrderHistory` for order tracking

### Order
- Uses `Payment` for payment processing
- Uses `Shipping` for shipping management
- Uses `ShoppingCart` for item management

### Promotion
- Uses `Item` for applying discounts

### OrderHistory
- Uses `Order` for storing order data

## Usage Example

```javascript
// Create a customer
const customer = new Customer("John", "Doe", "123 Main St", "john@example.com", "password123");

// Create items
const item1 = new Item("Shirts", "T-Shirt", "Cotton T-Shirt", 29.99);
const item2 = new Item("Pants", "Jeans", "Blue Jeans", 59.99);

// Add items to cart
customer.addToCart(item1);
customer.addToCart(item2);

// Login and checkout
customer.login("john@example.com", "password123");
customer.checkout("express");

// View order history
customer.orderHistory.viewHistory();
```

## Notes

- All classes are designed to work together seamlessly
- Each class has proper error handling and validation
- Classes follow JavaScript conventions (camelCase methods, proper getters/setters)
- All classes support both browser and Node.js environments
- Duplicate classes have been removed to prevent conflicts 