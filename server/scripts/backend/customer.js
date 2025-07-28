const fs = require('fs');
const path = require('path');
const Account = require('./access.js');
const ShoppingCart = require('./shopping-cart.js');
const OrderHistory = require('./order-history.js');

class Customer {
    constructor() {
        this.accountsPath = path.join(__dirname, '../../data/accounts/accounts.json');
    }

    async createAccount(formData) {
        try {
            // Create Account instance
            const account = new Account(
                formData.firstName,
                formData.lastName,
                formData.email,
                formData.password
            );

            // Validate the account data
            const validation = account.isValid();
            if (!validation.valid) {
                return {
                    success: false,
                    error: validation.error
                };
            }

            // Check if email already exists
            const existingAccounts = this.readAllAccounts();
            const emailExists = existingAccounts.some(acc => acc.email === formData.email);
            if (emailExists) {
                return {
                    success: false,
                    error: "Email already exists"
                };
            }

            // Convert account to JSON format
            const accountJSON = account.toJSON();

            // Add new account to array
            existingAccounts.push(accountJSON);

            // Write back to file
            fs.writeFileSync(this.accountsPath, JSON.stringify(existingAccounts, null, 2));

            return {
                success: true,
                message: 'Account created successfully',
                account: accountJSON
            };

        } catch (error) {
            return {
                success: false,
                error: error.message || 'Failed to create account'
            };
        }
    }

    async login(credentials) {
        try {
            const { email, password } = credentials;

            // Validate input
            if (!email || !password) {
                return {
                    success: false,
                    error: "Email and password are required"
                };
            }

            // Read all accounts
            const accounts = this.readAllAccounts();

            // Find account with matching email
            const account = accounts.find(acc => acc.email === email);

            if (!account) {
                return {
                    success: false,
                    error: "Invalid email or password"
                };
            }

            // Check password
            if (account.password !== password) {
                return {
                    success: false,
                    error: "Invalid email or password"
                };
            }

            // Return account data (without password for security)
            const accountData = { ...account };
            delete accountData.password;

            return {
                success: true,
                message: 'Login successful',
                account: accountData
            };

        } catch (error) {
            return {
                success: false,
                error: error.message || 'Login failed'
            };
        }
    }

    async logout() {
        // In a real application, this might handle session cleanup
        // For now, we'll just return a success message
        return {
            success: true,
            message: 'Logout successful'
        };
    }

    // Add item to cart using ShoppingCart
    async addToCart(userEmail, itemData) {
        try {
            const accounts = this.readAllAccounts();
            const accountIndex = accounts.findIndex(acc => acc.email === userEmail);
            if (accountIndex === -1) {
                return { success: false, error: "User not found" };
            }
            // Use ShoppingCart class
            const cart = new ShoppingCart(accounts[accountIndex].cart || []);
            cart.addItem(itemData);
            accounts[accountIndex].cart = cart.getItems();
            fs.writeFileSync(this.accountsPath, JSON.stringify(accounts, null, 2));
            return { success: true, message: 'Item added to cart successfully', cart: cart.getItems() };
        } catch (error) {
            return { success: false, error: error.message || 'Failed to add item to cart' };
        }
    }

    // Remove item from cart using ShoppingCart
    async removeFromCart(userEmail, SKU, size) {
        try {
            const accounts = this.readAllAccounts();
            const accountIndex = accounts.findIndex(acc => acc.email === userEmail);
            if (accountIndex === -1) {
                return { success: false, error: "User not found" };
            }
            const cart = new ShoppingCart(accounts[accountIndex].cart || []);
            const removed = cart.removeItem(SKU, size);
            accounts[accountIndex].cart = cart.getItems();
            fs.writeFileSync(this.accountsPath, JSON.stringify(accounts, null, 2));
            return { success: removed, message: removed ? 'Item removed from cart' : 'Item not found', cart: cart.getItems() };
        } catch (error) {
            return { success: false, error: error.message || 'Failed to remove item from cart' };
        }
    }

    // Get all items in cart using ShoppingCart
    async getCart(userEmail) {
        try {
            const accounts = this.readAllAccounts();
            const account = accounts.find(acc => acc.email === userEmail);
            if (!account) {
                return { success: false, error: "User not found" };
            }
            const cart = new ShoppingCart(account.cart || []);
            return { success: true, cart: cart.getItems() };
        } catch (error) {
            return { success: false, error: error.message || 'Failed to get cart' };
        }
    }

    // Get total cost of cart using ShoppingCart
    async getCartTotal(userEmail) {
        try {
            const accounts = this.readAllAccounts();
            const account = accounts.find(acc => acc.email === userEmail);
            if (!account) {
                return { success: false, error: "User not found" };
            }
            const cart = new ShoppingCart(account.cart || []);
            return { success: true, total: cart.getTotalCost() };
        } catch (error) {
            return { success: false, error: error.message || 'Failed to get cart total' };
        }
    }

    // Update account information
    async updateAccount(email, updateData) {
        try {
            const accounts = this.readAllAccounts();
            const idx = accounts.findIndex(acc => acc.email === email);
            if (idx === -1) {
                return { success: false, error: 'User not found' };
            }
            // Merge updateData into the existing account (do not allow email change)
            const updatedAccount = { ...accounts[idx], ...updateData, email: accounts[idx].email };
            accounts[idx] = updatedAccount;
            fs.writeFileSync(this.accountsPath, JSON.stringify(accounts, null, 2));
            const accountData = { ...updatedAccount };
            delete accountData.password;
            return { success: true, message: 'Account updated successfully', account: accountData };
        } catch (error) {
            return { success: false, error: error.message || 'Failed to update account' };
        }
    }

    // Add order number to user's orders array and clear cart
    addOrderToUser(userEmail, orderId) {
        const accounts = this.readAllAccounts();
        const idx = accounts.findIndex(acc => acc.email === userEmail);
        if (idx === -1) return false;
        if (!Array.isArray(accounts[idx].orders)) accounts[idx].orders = [];
        accounts[idx].orders.push(orderId);
        // Clear cart after order
        accounts[idx].cart = [];
        fs.writeFileSync(this.accountsPath, JSON.stringify(accounts, null, 2));
        return true;
    }

    // Get payment info for a user
    getPaymentInfo(userEmail) {
        const accounts = this.readAllAccounts();
        const user = accounts.find(acc => acc.email === userEmail);
        if (!user) return null;
        return user.paymentInfo || null;
    }

    // Get all orders for a user
    getUserOrders(userEmail) {
        const orderHistory = new OrderHistory();
        return orderHistory.getUserOrders(userEmail);
    }

    // Get a single order by ID
    getOrderById(orderId) {
        const orderHistory = new OrderHistory();
        return orderHistory.getOrderById(orderId);
    }

    readAllAccounts() {
        try {
            const fileContent = fs.readFileSync(this.accountsPath, 'utf8');
            return JSON.parse(fileContent);
        } catch (error) {
            return [];
        }
    }
}

module.exports = Customer;
