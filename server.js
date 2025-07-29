const express = require('express');
const fs = require('fs');
const path = require('path');
const Admin = require('./server/scripts/backend/admin.js');
const Customer = require('./server/scripts/backend/customer.js');
const Order = require('./server/scripts/backend/order.js');
const Messages = require('./server/scripts/backend/messages.js');
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Initialize admin and customer
const admin = new Admin();
const customer = new Customer();
const orderInstance = new Order();

// Serve index.html for root route
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// -------------------------------------------------- ALL ITEMS --------------------------------------------------

// GET all items
app.get("/api/items", (req, res) => {
    try {
        const itemsPath = path.join(__dirname, "server/data/items/items.json");
        const promotionsPath = path.join(__dirname, "server/data/promotions/promotions.json");
        
        const items = JSON.parse(fs.readFileSync(itemsPath, "utf8"));
        const promotions = JSON.parse(fs.readFileSync(promotionsPath, "utf8"));
        
        // Apply promotions to items
        const itemsWithPromotions = items.map(itemData => {
            const Item = require('./server/scripts/backend/item.js');
            const item = new Item(
                itemData.SKU,
                itemData.ProductName,
                itemData.Brand,
                itemData.Category,
                itemData.Price,
                itemData.Description,
                itemData.SizesQuantity,
                itemData.Images,
                itemData.Demographic,
                itemData.Color
            );
            return item.toJSON(promotions);
        });
        
        res.json(itemsWithPromotions);
    } catch (error) {
        console.error("Error getting items:", error);
        res.status(500).json({ error: "Failed to get items" });
    }
});

// -------------------------------------------------- SINGLE ITEM --------------------------------------------------

// POST new item 
app.post("/api/items", async (req, res) => {
    try {
        if (!req.body || Object.keys(req.body).length === 0) {
            return res.status(400).json({ success: false, error: "No data" });
        }

        // Call admin's createItem function
        const result = await admin.createItem(req.body);
        
        if (result.success) {
            res.status(201).json(result);
        } else {
            res.status(400).json(result);
        }
        
    } catch (error) {
        console.error("Error creating item:", error);
        res.status(500).json({ success: false, error: "Server error" });
    }
});

// GET single item
app.get("/api/items/:id", (req, res) => {
    try {
        const result = admin.readItem(req.params.id);
        
        if (result.success) {
            // Load promotions and apply to the item
            const promotionsPath = path.join(__dirname, "server/data/promotions/promotions.json");
            const promotions = JSON.parse(fs.readFileSync(promotionsPath, "utf8"));
            
            const Item = require('./server/scripts/backend/item.js');
            const item = new Item(
                result.item.SKU,
                result.item.ProductName,
                result.item.Brand,
                result.item.Category,
                result.item.Price,
                result.item.Description,
                result.item.SizesQuantity,
                result.item.Images,
                result.item.Demographic,
                result.item.Color
            );
            
            const itemWithPromotion = item.toJSON(promotions);
            res.json(itemWithPromotion);
        } else {
            res.status(404).json({ error: result.error });
        }
    } catch (error) {
        console.error("Error getting item:", error);
        res.status(500).json({ error: "Failed to get item" });
    }
});

// PUT update item
app.put("/api/items/:id", async (req, res) => {
    try {
        const result = await admin.updateItem(req.params.id, req.body);
        
        if (result.success) {
            res.json(result);
        } else {
            res.status(404).json(result);
        }
    } catch (error) {
        console.error("Error updating item:", error);
        res.status(500).json({ 
            success: false, 
            error: error.message || "Failed to update item" 
        });
    }
});

// DELETE item
app.delete("/api/items/:id", (req, res) => {
    try {
        const result = admin.deleteItem(req.params.id);
        
        if (result.success) {
            res.json(result);
        } else {
            res.status(404).json(result);
        }
    } catch (error) {
        console.error("Error deleting item:", error);
        res.status(500).json({ 
            success: false, 
            error: "Failed to delete item" 
        });
    }
});

// -------------------------------------------------- ALL PROMOTIONS --------------------------------------------------

// GET all promotions
app.get("/api/promotions", (req, res) => {
    try {
        const promotionsPath = path.join(__dirname, "server/data/promotions/promotions.json");
        const promotions = JSON.parse(fs.readFileSync(promotionsPath, "utf8"));
        res.json(promotions);
    } catch (error) {
        console.error("Error getting promotions:", error);
        res.status(500).json({ error: "Failed to get promotions" });
    }
});

// -------------------------------------------------- SINGLE PROMOTION --------------------------------------------------

// POST new promotion 
app.post("/api/promotions", async (req, res) => {
    try {
        if (!req.body || Object.keys(req.body).length === 0) {
            return res.status(400).json({ success: false, error: "No data" });
        }

        // Call admin's createPromotion function
        const result = await admin.createPromotion(req.body);
        
        if (result.success) {
            res.status(201).json(result);
        } else {
            res.status(400).json(result);
        }
        
    } catch (error) {
        console.error("Error creating promotion:", error);
        res.status(500).json({ success: false, error: "Server error" });
    }
});

// GET single promotion
app.get("/api/promotions/:id", (req, res) => {
    try {
        const result = admin.readPromotion(req.params.id);
        
        if (result.success) {
            res.json(result.promotion);
        } else {
            res.status(404).json({ error: result.error });
        }
    } catch (error) {
        console.error("Error getting promotion:", error);
        res.status(500).json({ error: "Failed to get promotion" });
    }
});

// PUT update promotion
app.put("/api/promotions/:id", async (req, res) => {
    try {
        const result = await admin.updatePromotion(req.params.id, req.body);
        
        if (result.success) {
            res.json(result);
        } else {
            res.status(404).json(result);
        }
    } catch (error) {
        console.error("Error updating promotion:", error);
        res.status(500).json({ 
            success: false, 
            error: error.message || "Failed to update promotion" 
        });
    }
});

// DELETE promotion
app.delete("/api/promotions/:id", (req, res) => {
    try {
        const result = admin.deletePromotion(req.params.id);
        
        if (result.success) {
            res.json(result);
        } else {
            res.status(404).json(result);
        }
    } catch (error) {
        console.error("Error deleting promotion:", error);
        res.status(500).json({ 
            success: false, 
            error: "Failed to delete promotion" 
        });
    }
});

// -------------------------------------------------- ALL ORDERS --------------------------------------------------

// GET all orders
app.get("/api/orders", (req, res) => {
    try {
        const ordersPath = path.join(__dirname, "server/data/orders/orders.json");
        const orders = JSON.parse(fs.readFileSync(ordersPath, "utf8"));
        res.json(orders);
    } catch (error) {
        console.error("Error getting orders:", error);
        res.status(500).json({ error: "Failed to get orders" });
    }
});

// GET all orders for a user
app.get('/api/orders/user/:userEmail', (req, res) => {
    try {
        const { userEmail } = req.params;
        if (!userEmail) {
            return res.status(400).json({ error: 'Missing userEmail' });
        }
        const userOrders = customer.getUserOrders(userEmail);
        res.json(userOrders);
    } catch (error) {
        res.status(500).json({ error: 'Failed to get user orders' });
    }
});

// GET single order by ID
app.get('/api/orders/order/:orderId', (req, res) => {
    try {
        const { orderId } = req.params;
        if (!orderId) {
            return res.status(400).json({ error: 'Missing orderId' });
        }
        const order = customer.getOrderById(orderId);
        if (!order) {
            return res.status(404).json({ error: 'Order not found' });
        }
        res.json(order);
    } catch (error) {
        res.status(500).json({ error: 'Failed to get order' });
    }
});

// POST update orders (for admin to update order status)
app.post('/api/orders/update', async (req, res) => {
    try {
        const updatedOrders = req.body;
        if (!Array.isArray(updatedOrders)) {
            return res.status(400).json({ error: 'Invalid data format' });
        }
        
        // Read current orders to compare status changes
        const ordersPath = path.join(__dirname, "server/data/orders/orders.json");
        let currentOrders = [];
        try {
            currentOrders = JSON.parse(fs.readFileSync(ordersPath, 'utf8'));
        } catch (e) {
            // If file doesn't exist or is empty, start with empty array
        }
        
        // Check for orders that were just changed to "Shipped" or "Delivered" status
        for (const updatedOrder of updatedOrders) {
            const currentOrder = currentOrders.find(order => order.OrderID === updatedOrder.OrderID);
            
            // Get customer's first name from accounts data
            const accounts = customer.readAllAccounts();
            const customerAccount = accounts.find(acc => acc.email === updatedOrder.CustomerEmail);
            const customerFirstName = customerAccount ? customerAccount.firstName : 'Customer';
            
            // Check for "Shipped" status change
            if (currentOrder && currentOrder.Status !== 'Shipped' && updatedOrder.Status === 'Shipped') {
                // Order status was just changed to "Shipped" - send shipping notification
                const now = new Date();
                
                const shippingMessage = {
                    date: now.toLocaleDateString(),
                    time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    header: "Your Order Has Shipped — Style Is on Its Way",
                    body: `Dear ${customerFirstName},\n\nWe're pleased to let you know that your order from The Clothing Store has been carefully packaged and is now on its way.\n\nFrom thoughtful details to refined silhouettes, each piece you selected is on the path to becoming a part of your signature look.\n\nThank you for choosing us.\nPersonal Style. Starts here.\n\nWarm regards,\nThe Clothing Store Team`,
                    linkMessage: "Track Your Order",
                    link: "/customer/account/orders.html"
                };
                
                // Add shipping notification to customer's messages
                await customer.addMessageToUser(updatedOrder.CustomerEmail, {
                    ...shippingMessage,
                    recipient: updatedOrder.CustomerEmail
                });
            }
            
            // Check for "Delivered" status change
            if (currentOrder && currentOrder.Status !== 'Delivered' && updatedOrder.Status === 'Delivered') {
                // Order status was just changed to "Delivered" - send delivery notification
                const now = new Date();
                
                const deliveryMessage = {
                    date: now.toLocaleDateString(),
                    time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    header: "Delivered — Your Style Has Arrived",
                    body: `Dear ${customerFirstName},\n\nWe're delighted to confirm that your order has been delivered.\n\nWe hope each piece brings inspiration, confidence, and joy to your wardrobe. Should you need assistance with styling, care, or fit, our team is always here to support you.\n\nThank you for allowing us to be part of your personal style journey.\nThe Clothing Store — Personal Style. Starts here.\n\nWarmly,\nThe Clothing Store Team`,
                    linkMessage: "View Order Details",
                    link: "/customer/account/orders.html"
                };
                
                // Add delivery notification to customer's messages
                await customer.addMessageToUser(updatedOrder.CustomerEmail, {
                    ...deliveryMessage,
                    recipient: updatedOrder.CustomerEmail
                });
            }
        }
        
        // Save updated orders
        fs.writeFileSync(ordersPath, JSON.stringify(updatedOrders, null, 2));
        
        res.json({ success: true, message: 'Orders updated successfully' });
    } catch (error) {
        console.error("Error updating orders:", error);
        res.status(500).json({ error: "Failed to update orders" });
    }
});

// -------------------------------------------------- SINGLE ORDER --------------------------------------------------

// -------------------------------------------------- CUSTOMER --------------------------------------------------

// Add to Cart endpoint
app.post('/api/cart', async (req, res) => {
    try {
        const { userEmail, item } = req.body;
        if (!userEmail || !item) {
            return res.status(400).json({ success: false, error: 'Missing userEmail or item' });
        }
        const result = await customer.addToCart(userEmail, item);
        if (result.success) {
            res.status(200).json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: error.message || 'Server error' });
    }
});

// Get Cart endpoint
app.get('/api/cart/:userEmail', async (req, res) => {
    try {
        const { userEmail } = req.params;
        if (!userEmail) {
            return res.status(400).json({ success: false, error: 'Missing userEmail' });
        }
        const result = await customer.getCart(userEmail);
        if (result.success) {
            res.status(200).json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: error.message || 'Server error' });
    }
});

// Remove from Cart endpoint
app.delete('/api/cart/:userEmail/:SKU/:size', async (req, res) => {
    try {
        const { userEmail, SKU, size } = req.params;
        if (!userEmail || !SKU || !size) {
            return res.status(400).json({ success: false, error: 'Missing userEmail, SKU, or size' });
        }
        const result = await customer.removeFromCart(userEmail, SKU, size);
        if (result.success) {
            res.status(200).json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: error.message || 'Server error' });
    }
});

// POST checkout (initiate order)
app.post('/api/checkout', async (req, res) => {
    try {
        const { userEmail, paymentInfo } = req.body;
        if (!userEmail || !paymentInfo) {
            return res.status(400).json({ success: false, error: 'Missing userEmail or paymentInfo' });
        }
        const result = orderInstance.createOrder(userEmail, paymentInfo, customer);
        if (result.success) {
            res.status(200).json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: error.message || 'Server error' });
    }
});

// -------------------------------------------------- PAYMENT --------------------------------------------------

// POST validate payment information
app.post("/api/payment/validate", async (req, res) => {
    try {
        if (!req.body || !req.body.paymentInfo) {
            return res.status(400).json({ success: false, error: "Payment information is required" });
        }

        const Payment = require('./server/scripts/backend/payment.js');
        const paymentInstance = new Payment();
        
        const result = paymentInstance.validatePaymentInfo(req.body.paymentInfo);
        
        if (result.success) {
            res.status(200).json(result);
        } else {
            res.status(400).json(result);
        }
        
    } catch (error) {
        console.error("Error validating payment:", error);
        res.status(500).json({ success: false, error: "Server error" });
    }
});

// POST process payment
app.post("/api/payment/process", async (req, res) => {
    try {
        if (!req.body || !req.body.paymentInfo) {
            return res.status(400).json({ success: false, error: "Payment information is required" });
        }

        const Payment = require('./server/scripts/backend/payment.js');
        const paymentInstance = new Payment();
        
        const result = paymentInstance.processPayment(req.body.paymentInfo);
        
        if (result.success) {
            res.status(200).json(result);
        } else {
            res.status(400).json(result);
        }
        
    } catch (error) {
        console.error("Error processing payment:", error);
        res.status(500).json({ success: false, error: "Server error" });
    }
});

// -------------------------------------------------- ALL ACCOUNTS --------------------------------------------------

// GET all accounts
app.get("/api/accounts", (req, res) => {
    try {
        const accountsPath = path.join(__dirname, "server/data/accounts/accounts.json");
        const accounts = JSON.parse(fs.readFileSync(accountsPath, "utf8"));
        res.json(accounts);
    } catch (error) {
        console.error("Error getting accounts:", error);
        res.status(500).json({ error: "Failed to get accounts" });
    }
});

// -------------------------------------------------- SINGLE ACCOUNT --------------------------------------------------

// POST new account 
app.post("/api/accounts", async (req, res) => {
    try {
        if (!req.body || Object.keys(req.body).length === 0) {
            return res.status(400).json({ success: false, error: "No data" });
        }

        // Call customer's createAccount function
        const result = await customer.createAccount(req.body);
        
        if (result.success) {
            res.status(201).json(result);
        } else {
            res.status(400).json(result);
        }
        
    } catch (error) {
        console.error("Error creating account:", error);
        res.status(500).json({ success: false, error: "Server error" });
    }
});

// POST login
app.post("/api/accounts/login", async (req, res) => {
    try {
        if (!req.body || Object.keys(req.body).length === 0) {
            return res.status(400).json({ success: false, error: "No data" });
        }

        // Call customer's login function
        const result = await customer.login(req.body);
        
        if (result.success) {
            res.status(200).json(result);
        } else {
            res.status(401).json(result);
        }
        
    } catch (error) {
        console.error("Error during login:", error);
        res.status(500).json({ success: false, error: "Server error" });
    }
});

// POST logout
app.post("/api/accounts/logout", async (req, res) => {
    try {
        // Call customer's logout function
        const result = await customer.logout();
        
        res.status(200).json(result);
        
    } catch (error) {
        console.error("Error during logout:", error);
        res.status(500).json({ success: false, error: "Server error" });
    }
});

// PUT update account
app.put('/api/accounts/:email', async (req, res) => {
    try {
        const { email } = req.params;
        const updateData = req.body;
        if (!email || !updateData) {
            return res.status(400).json({ success: false, error: 'Missing email or update data' });
        }
        const result = await customer.updateAccount(email, updateData);
        if (result.success) {
            res.status(200).json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: error.message || 'Server error' });
    }
});

// DELETE account
app.delete('/api/accounts/:email', async (req, res) => {
    try {
        const { email } = req.params;
        if (!email) {
            return res.status(400).json({ success: false, error: 'Missing email' });
        }
        const result = await customer.deleteAccount(email);
        if (result.success) {
            res.status(200).json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: error.message || 'Server error' });
    }
});

// -------------------------------------------------- MESSAGES --------------------------------------------------

// GET user messages
app.get("/api/accounts/messages", async (req, res) => {
    try {
        const { email } = req.query;
        if (!email) {
            return res.status(400).json({ success: false, error: 'Missing email parameter' });
        }

        const result = customer.getUserMessages(email);
        
        if (result.success) {
            res.status(200).json(result);
        } else {
            res.status(404).json(result);
        }
        
    } catch (error) {
        console.error("Error getting messages:", error);
        res.status(500).json({ success: false, error: "Server error" });
    }
});

// POST new message to user
app.post("/api/accounts/messages", async (req, res) => {
    try {
        const { email, message } = req.body;
        if (!email || !message) {
            return res.status(400).json({ success: false, error: 'Missing email or message data' });
        }

        // Add recipient to message data
        const messageWithRecipient = {
            ...message,
            recipient: email
        };

        const result = await customer.addMessageToUser(email, messageWithRecipient);
        
        if (result.success) {
            res.status(201).json(result);
        } else {
            res.status(400).json(result);
        }
        
    } catch (error) {
        console.error("Error adding message:", error);
        res.status(500).json({ success: false, error: "Server error" });
    }
});

// PUT mark message as read
app.put("/api/accounts/messages/:email/read/:messageId", async (req, res) => {
    try {
        const { email, messageId } = req.params;
        if (!email || !messageId) {
            return res.status(400).json({ success: false, error: 'Missing email or message ID' });
        }

        const result = await customer.markMessageAsRead(email, messageId);
        
        if (result.success) {
            res.status(200).json(result);
        } else {
            res.status(400).json(result);
        }
        
    } catch (error) {
        console.error("Error marking message as read:", error);
        res.status(500).json({ success: false, error: "Server error" });
    }
});

// PUT mark all messages as read
app.put("/api/accounts/messages/:email/read-all", async (req, res) => {
    try {
        const { email } = req.params;
        if (!email) {
            return res.status(400).json({ success: false, error: 'Missing email' });
        }

        const result = await customer.markAllMessagesAsRead(email);
        
        if (result.success) {
            res.status(200).json(result);
        } else {
            res.status(400).json(result);
        }
        
    } catch (error) {
        console.error("Error marking all messages as read:", error);
        res.status(500).json({ success: false, error: "Server error" });
    }
});

// GET unread message count
app.get("/api/accounts/messages/:email/unread-count", async (req, res) => {
    try {
        const { email } = req.params;
        if (!email) {
            return res.status(400).json({ success: false, error: 'Missing email' });
        }

        const result = await customer.getUnreadMessageCount(email);
        
        if (result.success) {
            res.status(200).json(result);
        } else {
            res.status(400).json(result);
        }
        
    } catch (error) {
        console.error("Error getting unread count:", error);
        res.status(500).json({ success: false, error: "Server error" });
    }
});

// -------------------------------------------------- ADMIN MESSAGE ENDPOINTS --------------------------------------------------

// GET all messages for admin
app.get("/api/admin/messages", async (req, res) => {
    try {
        const messages = new Messages();
        const allMessages = messages.readAllMessages();
        const readStatus = messages.readReadStatus();
        const accounts = customer.readAllAccounts();

        // Add read count and status to each message
        const messagesWithStatus = allMessages.map(message => {
            let readCount = 0;
            let status = 'sent';

            if (message.status === 'draft') {
                status = 'draft';
            } else if (message.recipient === 'all') {
                // Count how many users have read this message
                accounts.forEach(account => {
                    if (account.messageIds && account.messageIds.includes(message.id)) {
                        const userReadStatus = readStatus[account.email];
                        if (userReadStatus && userReadStatus[message.id] && userReadStatus[message.id].read) {
                            readCount++;
                        }
                    }
                });
            } else {
                // Individual message - check if recipient has read it
                const userReadStatus = readStatus[message.recipient];
                if (userReadStatus && userReadStatus[message.id] && userReadStatus[message.id].read) {
                    readCount = 1;
                }
            }

            return {
                ...message,
                readCount,
                status
            };
        });

        res.status(200).json({ success: true, messages: messagesWithStatus });
    } catch (error) {
        console.error("Error getting admin messages:", error);
        res.status(500).json({ success: false, error: "Server error" });
    }
});

// GET single message for admin
app.get("/api/admin/messages/:messageId", async (req, res) => {
    try {
        const { messageId } = req.params;
        const messages = new Messages();
        const allMessages = messages.readAllMessages();
        
        const message = allMessages.find(msg => msg.id === messageId);
        
        if (!message) {
            return res.status(404).json({ success: false, error: 'Message not found' });
        }

        res.status(200).json({ success: true, message });
    } catch (error) {
        console.error("Error getting admin message:", error);
        res.status(500).json({ success: false, error: "Server error" });
    }
});

// POST create new message (draft)
app.post("/api/admin/messages", async (req, res) => {
    try {
        const messageData = req.body;
        if (!messageData.recipient || !messageData.header || !messageData.body) {
            return res.status(400).json({ success: false, error: 'Missing required fields' });
        }

        const messages = new Messages();
        
        // Add current date and time
        const now = new Date();
        const currentDateTime = `${now.toLocaleDateString()} ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
        const messageWithMetadata = {
            ...messageData,
            dateSent: currentDateTime,
            dateReadReceived: null,
            lastUpdate: currentDateTime,
            status: messageData.status || 'draft'
        };

        const result = messages.addMessage(messageWithMetadata);
        
        if (result.success) {
            res.status(201).json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        console.error("Error creating admin message:", error);
        res.status(500).json({ success: false, error: "Server error" });
    }
});

// PUT update message
app.put("/api/admin/messages/:messageId", async (req, res) => {
    try {
        const { messageId } = req.params;
        const messageData = req.body;
        
        if (!messageData.recipient || !messageData.header || !messageData.body) {
            return res.status(400).json({ success: false, error: 'Missing required fields' });
        }

        const messages = new Messages();
        const allMessages = messages.readAllMessages();
        
        const messageIndex = allMessages.findIndex(msg => msg.id === messageId);
        
        if (messageIndex === -1) {
            return res.status(404).json({ success: false, error: 'Message not found' });
        }

        // Update message data with new lastUpdate timestamp
        const now = new Date();
        const currentDateTime = `${now.toLocaleDateString()} ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
        
        allMessages[messageIndex] = {
            ...allMessages[messageIndex],
            ...messageData,
            id: messageId, // Preserve the original ID
            lastUpdate: currentDateTime
        };

        // Write back to file
        fs.writeFileSync(messages.messagesPath, JSON.stringify(allMessages, null, 2));

        res.status(200).json({ success: true, message: 'Message updated successfully' });
    } catch (error) {
        console.error("Error updating admin message:", error);
        res.status(500).json({ success: false, error: "Server error" });
    }
});

// PUT send message (change status from draft to sent)
app.put("/api/admin/messages/:messageId/send", async (req, res) => {
    try {
        const { messageId } = req.params;
        const messages = new Messages();
        
        const result = messages.sendMessage(messageId);
        
        if (result.success) {
            res.status(200).json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        console.error("Error sending admin message:", error);
        res.status(500).json({ success: false, error: "Server error" });
    }
});

// DELETE message
app.delete("/api/admin/messages/:messageId", async (req, res) => {
    try {
        const { messageId } = req.params;
        const messages = new Messages();
        
        const result = messages.deleteMessage(messageId);
        
        if (result.success) {
            res.status(200).json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        console.error("Error deleting admin message:", error);
        res.status(500).json({ success: false, error: "Server error" });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
}); 