# The Clothing Store
Building a shopping website

To run:
1. In terminal:
- cd [Folder to clone project]
- git clone https://github.com/Mint216/CPSC-362-Project.git
- cd [Project folder]
2. (If not installed):
- npm install
- npm install express
- npm init -y
3. Run to start server: 
- npm start
4. Open a browser and go to localhost:3000



Colors:
- BROWN:        rgb(122, 92, 68)
- BEIGE:        rgb(250, 247, 239)
- DARK BLUE:    rgb(17, 28, 40)
- LIGHT GRAY:   rgb(174, 174, 174)
- GRAY:         rgb(128, 128, 128)


.
├── bug-log.txt
├── package-lock.json
├── package.json
├── public
│   ├── admin
│   │   ├── admin.html                          // Admin dashbaord - Root of admin capabilities
│   │   ├── include                             
│   │   │   └── header.html                     // Admin header - Basically same accesses as admin dashboard
│   │   ├── pages   
│   │   │   ├── catalog.html                    // Lists existing items allowing for item editing/deletion. Button to create new item
│   │   │   ├── orders.html                     // Lists all orders and allows to filter
│   │   │   └── promotions.html                 // 
│   │   ├── scripts
│   │   │   ├── admin.js
│   │   │   ├── catalog.js
│   │   │   ├── order-details.js
│   │   │   ├── orders.js
│   │   │   ├── promotions.js
│   │   │   ├── view-item.js
│   │   │   └── view-promotion.js
│   │   ├── styles
│   │   │   ├── catalog.css
│   │   │   ├── editor.css
│   │   │   └── styles.css
│   │   └── view
│   │       ├── view-item.html
│   │       ├── view-order-details.html
│   │       └── view-promotion.html
│   ├── assets
│   │   ├── icons
│   │   ├── imgs
│   │   ├── include
│   │   │   ├── footer.html
│   │   │   └── header.html
│   │   └── item-imgs
│   ├── customer
│   │   ├── access
│   │   │   ├── login.html
│   │   │   └── signup.html
│   │   ├── account
│   │   │   ├── account.html
│   │   │   ├── cart.html
│   │   │   ├── checkout.html
│   │   │   ├── messages.html
│   │   │   ├── orders.html
│   │   │   ├── settings.html
│   │   │   └── view-order.html
│   │   ├── catalog
│   │   │   ├── brands.html
│   │   │   ├── browse.html
│   │   │   ├── customize.html
│   │   │   ├── kids.html
│   │   │   ├── men.html
│   │   │   └── women.html
│   │   ├── company
│   │   │   ├── about-us.html
│   │   │   ├── contact.html
│   │   │   ├── legal
│   │   │   │   ├── accessibility.html
│   │   │   │   ├── cookie-policy.html
│   │   │   │   ├── privacy-policy.html
│   │   │   │   ├── sales-and-returns.html
│   │   │   │   ├── site-map.html
│   │   │   │   └── terms-of-use.html
│   │   │   └── sustainability.html
│   │   └── scripts
│   │       ├── account.js
│   │       ├── browse.js
│   │       ├── cart.js
│   │       ├── checkout.js
│   │       ├── customize.js
│   │       ├── home.js
│   │       ├── main.js
│   │       ├── navigation.js
│   │       ├── orders.js
│   │       ├── settings.js
│   │       ├── sidebar.js
│   │       └── view-order.js
│   ├── index.html
│   └── styles
│       ├── access.css
│       ├── account.css
│       ├── archive
│       │   └── fields.css
│       ├── browse.css
│       ├── catalog.css
│       ├── checkout.css
│       ├── customize.css
│       ├── footer.css
│       ├── form.css
│       ├── header.css
│       ├── home.css
│       ├── sidebar.css
│       ├── styles.css
│       ├── table.css
│       └── view-order.css
├── README.md
├── reference
│   ├── http.md
│   └── item.md
├── server
│   ├── data
│   │   ├── accounts
│   │   │   ├── accounts.backup.json
│   │   │   └── accounts.json
│   │   ├── items
│   │   │   └── items.json
│   │   ├── orders
│   │   │   └── orders.json
│   │   └── promotions
│   │       └── promotions.json
│   └── scripts
│       ├── backend
│       │   ├── access.js
│       │   ├── admin.js
│       │   ├── customer.js
│       │   ├── item.js
│       │   ├── order-history.js
│       │   ├── order.js
│       │   ├── payment.js
│       │   ├── promotion.js
│       │   └── shopping-cart.js
│       ├── testcases.js
│       └── tests
│           ├── access-tests.js
│           ├── admin-tests.js
│           ├── all-tests.js
│           ├── customer-tests.js
│           ├── item-tests.js
│           ├── order-history-tests.js
│           ├── order-tests.js
│           ├── payment-tests.js
│           ├── promotion-tests.js
│           └── shopping-cart-tests.js
└── server.js
