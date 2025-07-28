const express = require('express');
const fs = require('fs');
const path = require('path');
const Admin = require('./server/scripts/backend/admin.js');
const Customer = require('./server/scripts/backend/customer.js');
const Order = require('./server/scripts/backend/order.js');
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
        const items = JSON.parse(fs.readFileSync(itemsPath, "utf8"));
        res.json(items);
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
            res.json(result.item);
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


const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
}); 