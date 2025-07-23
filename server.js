const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
app.use(express.json());

const PROJECT_ROOT = __dirname;
const ITEMS_PATH = path.join(PROJECT_ROOT, 'data/items/items.json');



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
      cardNumber: '',                       // Should be hashed (Except last 4 digits if possible)
      pin: '',                              // Should be hashed
      nameOnCard: ''
    },
    shippingAddress: '',
    billingAddress: '',                     // Necessary? We don't use it but everyone else has it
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



// Serve static files from project root 
app.use(express.static(PROJECT_ROOT));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`)); 