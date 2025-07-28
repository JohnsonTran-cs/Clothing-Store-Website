const express = require('express');
const fs = require('fs');
const path = require('path');
const Admin = require('./scripts/backend/admin.js');
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname)));

// Initialize admin
const admin = new Admin();

// GET all items
app.get("/api/items", (req, res) => {
    try {
        const itemsPath = path.join(__dirname, "data/items/items.json");
        const items = JSON.parse(fs.readFileSync(itemsPath, "utf8"));
        res.json(items);
    } catch (error) {
        console.error("Error getting items:", error);
        res.status(500).json({ error: "Failed to get items" });
    }
});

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

// GET all promotions
app.get("/api/promotions", (req, res) => {
    try {
        const promotionsPath = path.join(__dirname, "data/promotions/promotions.json");
        const promotions = JSON.parse(fs.readFileSync(promotionsPath, "utf8"));
        res.json(promotions);
    } catch (error) {
        console.error("Error getting promotions:", error);
        res.status(500).json({ error: "Failed to get promotions" });
    }
});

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

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
}); 