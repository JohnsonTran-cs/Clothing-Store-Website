const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
app.use(express.json());

const PROJECT_ROOT = __dirname;
const ITEMS_PATH = path.join(PROJECT_ROOT, 'data/items/items.json');

function log(message) {
    console.log(`[CLIENT LOG]: ${message}`);
}

app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET,POST,DELETE,OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type');
    next();
});



// DELETE PRODUCT ID
// Description:   Deletes an item from the items.json file using the ProductID. Used in the admin catalog page.
// Inputs:        ProductID
// Outputs:       Success/Failure
//                Error: If the items.json file is not found, return a 500 error.
// Side Effects: Deletes an item from the items.json file.
app.delete('/api/items/:id', (req, res) => {
    const id = req.params.id;
    let items = [];
    try {
        items = JSON.parse(fs.readFileSync(ITEMS_PATH, 'utf8'));
    } catch (e) {
        return res.status(500).json({ success: false, error: 'Failed to read items.json' });
    }
    const newItems = items.filter(item => item.ProductID !== id);
    try {
        fs.writeFileSync(ITEMS_PATH, JSON.stringify(newItems, null, 2));
    } catch (e) {
        return res.status(500).json({ success: false, error: 'Failed to write items.json' });
    }
    res.json({ success: true });
});



// SIGNUP
// Description:   Creates a new account in the accounts.json file. All account info (other than inputs) is left blank upon account creation.
// Inputs:        firstName, lastName, email, password
// Outputs:       Success/Failure
//                Error: If the accounts.json file is not found, return a 500 error.
// Side Effects: Creates a new account in the accounts.json file.
app.post('/api/signup', (req, res) => {
    const account = req.body;

    // Check 1: Field is not empty
    if (!account.firstName || !account.lastName || !account.email || !account.password) {
        return res.status(400).json({ success: false, message: 'Missing required fields.' });
        console.log('Missing required fields.');
    }

    // Check 2: Email is not already registered
    const ACCOUNTS_PATH = path.join(PROJECT_ROOT, 'data/accounts/accounts.json');
    let accounts = [];
    try {
        // Get existing accounts info from accounts.json
        const fileContent = fs.existsSync(ACCOUNTS_PATH) ? fs.readFileSync(ACCOUNTS_PATH, 'utf8') : '';
        accounts = fileContent ? JSON.parse(fileContent) : [];
    } catch (e) {
        // If accounts.json file not found, return a 500 error
        return res.status(500).json({ success: false, message: 'Failed to read accounts.json' });
    }
    // Email registration check
    if (accounts.some(acc => acc.email === account.email)) {
        return res.status(409).json({ success: false, message: 'Email already registered.' });
    }

    // New account struct
    const newAccount = {
        firstName: account.firstName,
        lastName: account.lastName,
        email: account.email,
        password: account.password,             // Should be hashed
        paymentInfo: {
            cardNumber: "",                       // Should be hashed (Except last 4 digits if possible)
            pin: "",                              // Should be hashed
            nameOnCard: ""
        },
        shippingAddress: {
            street: "",
            city: "",
            state: "",
            zip: "",
            country: ""
        },
        billingAddress: {
            street: "",
            city: "",
            state: "",
            zip: "",
            country: ""
        },
        cart: [],
        orders: []
    };

    // Add new account to accounts.json
    accounts.push(newAccount);

    try {
        // Write new account to accounts.json
        fs.writeFileSync(ACCOUNTS_PATH, JSON.stringify(accounts, null, 2));
    } catch (e) {
        // If accounts.json file not found, return a 500 error
        return res.status(500).json({ success: false, message: 'Failed to write accounts.json' });
    }

    // Return success since no errors were thrown
    res.json({ success: true });
});



// LOGIN
// Description:   Authenticates a user by checking email and password against accounts.json.
// Inputs:        email, password
// Outputs:       Success/Failure, user info (except password)
//                Error: If the accounts.json file is not found, return a 500 error.
// Side Effects:  None
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ success: false, message: 'Missing email or password.' });
    }
    const ACCOUNTS_PATH = path.join(PROJECT_ROOT, 'data/accounts/accounts.json');
    let accounts = [];
    try {
        const fileContent = fs.existsSync(ACCOUNTS_PATH) ? fs.readFileSync(ACCOUNTS_PATH, 'utf8') : '';
        accounts = fileContent ? JSON.parse(fileContent) : [];
    } catch (e) {
        return res.status(500).json({ success: false, message: 'Failed to read accounts.json' });
    }
    const user = accounts.find(acc => acc.email === email && acc.password === password);
    if (!user) {
        return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }
    // Exclude password from response
    const { password: _, ...userWithoutPassword } = user;
    res.json({ success: true, user: userWithoutPassword });
});



// CLIENT LOGGING ENDPOINT
// Description:   Receives log messages from the client and prints them to the server console.
// Inputs:        message (in JSON body)
// Outputs:       Success/Failure
// Side effects:  Logs message to server terminal.
app.post('/log', (req, res) => {
    const { message } = req.body;
    if (!message) {
        return res.status(400).json({ success: false, error: 'No message provided.' });
    }
    console.log(`[CLIENT LOG]: ${message}`);
    res.json({ success: true });
});


// ADD NEW ITEM ENDPOINT
// Description:   Adds a new item to the items.json file. Used in the admin new-item page.
// Inputs:        Item object (in request body)
// Outputs:       Success/Failure
//                Error: If the items.json file is not found, return a 500 error.
// Side Effects:  Appends a new item to the items.json file.
app.post('/api/items', (req, res) => {
    const newItem = req.body;
    const itemsPath = path.join(__dirname, 'data/items/items.json');
    fs.readFile(itemsPath, 'utf8', (err, data) => {
        if (err) return res.status(500).json({ error: 'Failed to read items file.' });
        let items = [];
        try {
            items = JSON.parse(data);
        } catch (e) {}
        items.push(newItem);
        fs.writeFile(itemsPath, JSON.stringify(items, null, 2), err => {
            if (err) return res.status(500).json({ error: 'Failed to write items file.' });
            res.status(201).json({ message: 'Item added successfully.' });
        });
    });
});


// UPDATE ITEM ENDPOINT
// Description:   Updates an existing item in the items.json file by ProductID.
// Inputs:        Item object (in request body), ProductID in URL
// Outputs:       Success/Failure
//                Error: If the items.json file is not found, return a 500 error.
// Side Effects:  Updates the item in the items.json file.
app.put('/api/items/:id', (req, res) => {
    const id = req.params.id;
    const updatedItem = req.body;
    let items = [];
    try {
        items = JSON.parse(fs.readFileSync(ITEMS_PATH, 'utf8'));
    } catch (e) {
        return res.status(500).json({ success: false, error: 'Failed to read items.json' });
    }
    let found = false;
    items = items.map(item => {
        if (item.ProductID === id) {
            found = true;
            return updatedItem;
        }
        return item;
    });
    if (!found) {
        return res.status(404).json({ success: false, error: 'Item not found' });
    }
    try {
        fs.writeFileSync(ITEMS_PATH, JSON.stringify(items, null, 2));
    } catch (e) {
        return res.status(500).json({ success: false, error: 'Failed to write items.json' });
    }
    res.json({ success: true });
});


// UPDATE ACCOUNT ENDPOINT
// Description:   Updates an existing user in the accounts.json file by email.
// Inputs:        User object (in request body)
// Outputs:       Success/Failure
//                Error: If the accounts.json file is not found, return a 500 error.
// Side Effects:  Updates the user in the accounts.json file.
app.post('/api/update-account', (req, res) => {
    const updatedUser = req.body;
    const ACCOUNTS_PATH = path.join(PROJECT_ROOT, 'data/accounts/accounts.json');
    let accounts = [];
    try {
        const fileContent = fs.existsSync(ACCOUNTS_PATH) ? fs.readFileSync(ACCOUNTS_PATH, 'utf8') : '';
        accounts = fileContent ? JSON.parse(fileContent) : [];
    } catch (e) {
        return res.status(500).json({ success: false, message: 'Failed to read accounts.json' });
    }
    const idx = accounts.findIndex(acc => acc.email === updatedUser.email);
    if (idx !== -1) {
        accounts[idx] = { ...accounts[idx], ...updatedUser };
        try {
            fs.writeFileSync(ACCOUNTS_PATH, JSON.stringify(accounts, null, 2));
        } catch (e) {
            return res.status(500).json({ success: false, message: 'Failed to write accounts.json' });
        }
        res.json({ success: true });
    } else {
        res.status(404).json({ success: false, message: 'User not found' });
    }
});

// DELETE ACCOUNT ENDPOINT
// Description:   Deletes a user account from the accounts.json file by email.
// Inputs:        email (in request body)
// Outputs:       Success/Failure
//                Error: If the accounts.json file is not found, return a 500 error.
// Side Effects:  Removes the user from the accounts.json file.
app.post('/api/delete-account', (req, res) => {
    const { email } = req.body;
    if (!email) {
        return res.status(400).json({ success: false, message: 'Email is required' });
    }
    
    const ACCOUNTS_PATH = path.join(PROJECT_ROOT, 'data/accounts/accounts.json');
    let accounts = [];
    try {
        const fileContent = fs.existsSync(ACCOUNTS_PATH) ? fs.readFileSync(ACCOUNTS_PATH, 'utf8') : '';
        accounts = fileContent ? JSON.parse(fileContent) : [];
    } catch (e) {
        return res.status(500).json({ success: false, message: 'Failed to read accounts.json' });
    }
    
    // Normalize email for comparison (trim whitespace and convert to lowercase)
    const normalizedEmail = email.trim().toLowerCase();
    
    const initialLength = accounts.length;
    accounts = accounts.filter(acc => {
        // Normalize stored email for comparison
        const storedEmail = acc.email ? acc.email.trim().toLowerCase() : '';
        return storedEmail !== normalizedEmail;
    });
    
    if (accounts.length === initialLength) {
        return res.status(404).json({ success: false, message: `User with email '${email}' not found` });
    }
    
    try {
        fs.writeFileSync(ACCOUNTS_PATH, JSON.stringify(accounts, null, 2));
    } catch (e) {
        return res.status(500).json({ success: false, message: 'Failed to write accounts.json' });
    }
    
    res.json({ success: true, message: 'Account deleted successfully' });
});

// ADD TO CART ENDPOINT
// Description:   Adds an item to a user's cart in the accounts.json file.
// Inputs:        username, cartItem (in request body)
// Outputs:       Success/Failure
//                Error: If the accounts.json file is not found, return a 500 error.
// Side Effects:  Adds item to user's cart in accounts.json file.
app.post('/api/cart/add', (req, res) => {
    const { username, cartItem } = req.body;
    
    if (!username || !cartItem) {
        return res.status(400).json({ success: false, message: 'Missing username or cart item.' });
    }

    const ACCOUNTS_PATH = path.join(PROJECT_ROOT, 'data/accounts/accounts.json');
    let accounts = [];
    try {
        const fileContent = fs.existsSync(ACCOUNTS_PATH) ? fs.readFileSync(ACCOUNTS_PATH, 'utf8') : '';
        accounts = fileContent ? JSON.parse(fileContent) : [];
    } catch (e) {
        return res.status(500).json({ success: false, message: 'Failed to read accounts.json' });
    }

    const userIndex = accounts.findIndex(acc => acc.email === username);
    if (userIndex === -1) {
        return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Initialize cart if it doesn't exist
    if (!accounts[userIndex].cart) {
        accounts[userIndex].cart = [];
    }

    // Add item to cart
    accounts[userIndex].cart.push(cartItem);

    try {
        fs.writeFileSync(ACCOUNTS_PATH, JSON.stringify(accounts, null, 2));
    } catch (e) {
        return res.status(500).json({ success: false, message: 'Failed to write accounts.json' });
    }

    res.json({ success: true, message: 'Item added to cart successfully' });
});


// API endpoint to add a new promotion
app.post('/api/promotions', (req, res) => {
    const newPromo = req.body;
    const promosPath = path.join(__dirname, 'data/promotions/promotions.json');
    fs.readFile(promosPath, 'utf8', (err, data) => {
        if (err) return res.status(500).json({ error: 'Failed to read promotions file.' });
        let promos = [];
        try {
            promos = JSON.parse(data);
        } catch (e) {}
        promos.push(newPromo);
        fs.writeFile(promosPath, JSON.stringify(promos, null, 2), err => {
            if (err) return res.status(500).json({ error: 'Failed to write promotions file.' });
            res.status(201).json({ message: 'Promotion added successfully.' });
        });
    });
});

// CREATE ORDER ENDPOINT
// Description:   Creates a new order in the orders.json file.
// Inputs:        Order object (in request body)
// Outputs:       Success/Failure
//                Error: If the orders.json file is not found, return a 500 error.
// Side Effects:  Creates a new order in the orders.json file.
app.post('/api/orders', (req, res) => {
    const newOrder = req.body;
    const ORDERS_PATH = path.join(PROJECT_ROOT, 'data/orders/orders.json');
    
    let orders = [];
    try {
        const fileContent = fs.existsSync(ORDERS_PATH) ? fs.readFileSync(ORDERS_PATH, 'utf8') : '';
        orders = fileContent ? JSON.parse(fileContent) : [];
    } catch (e) {
        return res.status(500).json({ success: false, message: 'Failed to read orders.json' });
    }
    
    // Add new order
    orders.push(newOrder);
    
    try {
        fs.writeFileSync(ORDERS_PATH, JSON.stringify(orders, null, 2));
    } catch (e) {
        return res.status(500).json({ success: false, message: 'Failed to write orders.json' });
    }
    
    res.status(201).json({ success: true, message: 'Order created successfully' });
});

// UPDATE ORDERS ENDPOINT
// Description:   Updates the orders.json file with new order data.
// Inputs:        Orders array (in request body)
// Outputs:       Success/Failure
//                Error: If the orders.json file is not found, return a 500 error.
// Side Effects:  Updates the orders.json file.
app.post('/api/orders/update', (req, res) => {
    const updatedOrders = req.body;
    const ORDERS_PATH = path.join(PROJECT_ROOT, 'data/orders/orders.json');
    
    try {
        fs.writeFileSync(ORDERS_PATH, JSON.stringify(updatedOrders, null, 2));
    } catch (e) {
        return res.status(500).json({ success: false, message: 'Failed to write orders.json' });
    }
    
    res.json({ success: true, message: 'Orders updated successfully' });
});

// Serve static files from project root 
app.use(express.static(PROJECT_ROOT));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`)); 