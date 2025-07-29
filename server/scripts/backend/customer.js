const fs = require('fs');
const path = require('path');
const Account = require('./access.js');
const ShoppingCart = require('./shopping-cart.js');
const OrderHistory = require('./order-history.js');
const Messages = require('./messages.js');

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

            // Add messageIds field to new account
            accountJSON.messageIds = [];

            // Add new account to array
            existingAccounts.push(accountJSON);

            // Write back to file
            fs.writeFileSync(this.accountsPath, JSON.stringify(existingAccounts, null, 2));

            // Create welcome message for new account using the Messages class
            const Messages = require('./messages.js');
            const messages = new Messages();
            
            const now = new Date();
            const welcomeMessageData = {
                dateSent: now.toLocaleDateString() + ' ' + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                dateReadReceived: null,
                lastUpdate: now.toLocaleDateString() + ' ' + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                header: "Welcome to The Clothing Store — Personal Style. Starts here.",
                body: `Dear ${formData.firstName},\n\nWelcome to The Clothing Store.\n\nWe're honored to have you with us as you begin your journey into elevated, intentional style. At The Clothing Store, every piece is thoughtfully selected to help you express individuality with confidence and refinement.\n\nOur motto — Personal Style. Starts here. — is more than a statement. It's our promise to provide a curated experience where luxury, craftsmanship, and self-expression come together seamlessly.\n\nAs a member, you'll enjoy:\n\t•\tEarly access to new arrivals and exclusive drops\n\t•\tTailored recommendations based on your taste\n\t•\tA seamless shopping experience rooted in quality and care\n\nWe invite you to explore the collection and find pieces that feel like you — only elevated.\n\nShould you ever need guidance, our dedicated team is here to assist you.\n\nWarm regards,\nThe Clothing Store Team`,
                linkMessage: "Begin Your Style Journey",
                link: "/index.html",
                recipient: formData.email,
                status: 'sent'
            };

            // Add welcome message using the Messages class
            const messageResult = messages.addMessage(welcomeMessageData);
            if (messageResult.success) {
                // The message is automatically added to the user's messageIds array
                // No need to manually add it here
            }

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
        
        // Get order details for the confirmation message
        const orderHistory = new OrderHistory();
        const orderDetails = orderHistory.getOrderById(orderId);
        
        // Create order confirmation message using the Messages class
        const Messages = require('./messages.js');
        const messages = new Messages();
        
        const now = new Date();
        const orderConfirmationMessageData = {
            dateSent: now.toLocaleDateString() + ' ' + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            dateReadReceived: null,
            lastUpdate: now.toLocaleDateString() + ' ' + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            header: "Your Order Has Been Received — Thank You for Choosing The Clothing Store",
            body: `Dear ${accounts[idx].firstName},\n\nThank you for your order — your curated pieces are being carefully prepared.\n\nAt The Clothing Store, we believe that Personal Style. Starts here. Your selections reflect that belief, and we're honored to be part of your journey.\n\nOrder Summary:\n\nOrder Number: ${orderId}\nPlaced On: ${orderDetails ? orderDetails.DatePlaced : now.toLocaleDateString()}\nShipping To: ${orderDetails ? orderDetails.ShippingAddress : 'Address on file'}\n\nYou'll receive another update with tracking details once your order ships. In the meantime, feel free to reach out to our team should you need anything — we're here to ensure your experience is seamless.\n\nThank you again for choosing The Clothing Store.\n\nWarm regards,\nThe Clothing Store Team`,
            linkMessage: "View Order Details",
            link: "/customer/account/orders.html",
            recipient: userEmail,
            status: 'sent'
        };

        // Add order confirmation message using the Messages class with cart clearing
        const messageResult = messages.addMessage(orderConfirmationMessageData, (userAccount) => {
            // Clear cart after order
            userAccount.cart = [];
        });
        if (!messageResult.success) {
            console.error('Failed to add order confirmation message:', messageResult.error);
        }
        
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

    // Get user messages
    getUserMessages(email) {
        const messages = new Messages();
        return messages.getUserMessages(email);
    }

    // Add message to user
    addMessageToUser(email, messageData) {
        const messages = new Messages();
        return messages.addMessage(messageData);
    }

    // Mark message as read
    markMessageAsRead(email, messageId) {
        const messages = new Messages();
        return messages.markMessageAsRead(email, messageId);
    }

    // Mark all messages as read
    markAllMessagesAsRead(email) {
        const messages = new Messages();
        return messages.markAllMessagesAsRead(email);
    }

    // Get unread message count
    getUnreadMessageCount(email) {
        const messages = new Messages();
        return messages.getUnreadMessageCount(email);
    }

    // Delete message
    deleteMessage(messageId) {
        const messages = new Messages();
        return messages.deleteMessage(messageId);
    }

    readAllAccounts() {
        try {
            const fileContent = fs.readFileSync(this.accountsPath, 'utf8');
            return JSON.parse(fileContent);
        } catch (error) {
            return [];
        }
    }

    async deleteAccount(email) {
        try {
            // Read all accounts
            const accounts = this.readAllAccounts();
            
            // Find the account to delete
            const accountIndex = accounts.findIndex(acc => acc.email === email);
            
            if (accountIndex === -1) {
                return {
                    success: false,
                    error: "Account not found"
                };
            }

            // Remove the account from the array
            accounts.splice(accountIndex, 1);

            // Write back to file
            fs.writeFileSync(this.accountsPath, JSON.stringify(accounts, null, 2));

            return {
                success: true,
                message: 'Account deleted successfully'
            };

        } catch (error) {
            return {
                success: false,
                error: error.message || 'Failed to delete account'
            };
        }
    }
}

module.exports = Customer;
