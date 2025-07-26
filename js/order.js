// Order.js
// Order class encapsulating all order management logic

class Order {
    // Global variables for sorting
    static currentSort = { column: 'OrderID', asc: true };
    static columnKeys = [
        'OrderID', 'DatePlaced', 'TimePlaced', 'NumberOfItems', 'TotalPrice', 'Status'
    ];

    /**
     * Check if a user is logged in and return the user object.
     * @returns {object|null}
     */
    static getLoggedInUser() {
        const user = localStorage.getItem('loggedInUser');
        return user ? JSON.parse(user) : null;
    }

    /**
     * Load orders for the logged in user. Redirects to login if not authenticated.
     * @returns {Promise<Array>}
     */
    static async loadUserOrders() {
        const user = Order.getLoggedInUser();
        if (!user) {
            window.location.href = '/access/login.html';
            return [];
        }
        try {
            const response = await fetch('/data/orders/orders.json');
            const orders = await response.json();
            const userOrders = Array.isArray(orders) ? orders.filter(order => order.CustomerEmail === user.email) : [];
            return userOrders;
        } catch (error) {
            console.error('Error loading orders:', error);
            return [];
        }
    }

    /**
     * Sort orders based on current sort configuration.
     * @param {Array} orders
     * @returns {Array}
     */
    static sortOrders(orders) {
        return orders.slice().sort((a, b) => {
            let aVal, bVal;
            if (Order.currentSort.column === 'NumberOfItems') {
                aVal = Array.isArray(a.ItemsOrdered) ? a.ItemsOrdered.length : 0;
                bVal = Array.isArray(b.ItemsOrdered) ? b.ItemsOrdered.length : 0;
            } else if (Order.currentSort.column === 'TotalPrice') {
                aVal = Number(a.TotalPrice);
                bVal = Number(b.TotalPrice);
            } else {
                aVal = (a[Order.currentSort.column] || '').toString().toLowerCase();
                bVal = (b[Order.currentSort.column] || '').toString().toLowerCase();
            }
            if (aVal < bVal) return Order.currentSort.asc ? -1 : 1;
            if (aVal > bVal) return Order.currentSort.asc ? 1 : -1;
            return 0;
        });
    }

    /**
     * Render the orders table body with the given orders.
     * @param {Array} orders
     */
    static renderOrdersTable(orders) {
        const tbody = document.getElementById('orders-tbody');
        if (!tbody) return;
        
        if (orders.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">No orders found</td></tr>';
            return;
        }
        
        tbody.innerHTML = '';
        orders.forEach(order => tbody.appendChild(Order.createOrderRow(order)));
    }

    /**
     * Create a table row for an order.
     * @param {object} order
     * @returns {HTMLTableRowElement}
     */
    static createOrderRow(order) {
        const formatted = Order.formatOrderData(order);
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${order.OrderID}</td>
            <td>${formatted.datePlaced}</td>
            <td>${formatted.timePlaced}</td>
            <td>${formatted.numberOfItems}</td>
            <td>${formatted.totalPrice}</td>
            <td><span class="status-badge ${formatted.statusClass}">${order.Status}</span></td>
            <td>
                <button class="text-button" data-action="view" data-order-id="${order.OrderID}">View</button>
                <button class="text-button" data-action="return" data-order-id="${order.OrderID}">Return</button>
            </td>
        `;
        
        // Add event listeners for buttons
        const viewBtn = row.querySelector('[data-action="view"]');
        const returnBtn = row.querySelector('[data-action="return"]');
        
        viewBtn.addEventListener('click', () => Order.viewOrder(order.OrderID));
        returnBtn.addEventListener('click', () => Order.returnOrder(order.OrderID));
        
        return row;
    }

    /**
     * Format order data for display in table.
     * @param {object} order
     * @returns {object}
     */
    static formatOrderData(order) {
        const numberOfItems = Array.isArray(order.ItemsOrdered) ? order.ItemsOrdered.length : 0;
        const datePlaced = new Date(order.DatePlaced).toLocaleDateString();
        const timePlaced = order.TimePlaced || 'N/A';
        const totalPrice = `$${Number(order.TotalPrice).toFixed(2)}`;
        let statusClass = '';
        
        switch (order.Status) {
            case 'Ordered': statusClass = 'status-ordered'; break;
            case 'Shipped': statusClass = 'status-shipped'; break;
            case 'Delivered': statusClass = 'status-delivered'; break;
            case 'Returned': statusClass = 'status-returned'; break;
            default: statusClass = 'status-default';
        }
        
        return { numberOfItems, datePlaced, timePlaced, totalPrice, statusClass };
    }

    /**
     * View an order (navigates to details page).
     * @param {string} orderId
     */
    static viewOrder(orderId) {
        localStorage.setItem('viewOrderId', orderId);
        window.location.href = '/account/order-details.html';
    }

    /**
     * Process a return request for an order.
     * @param {string} orderId
     */
    static async returnOrder(orderId) {
        const user = Order.getLoggedInUser();
        if (!user) return;
        
        try {
            const orders = await Order.loadUserOrders();
            const order = orders.find(o => o.OrderID === orderId);
            
            if (!order) {
                alert('Order not found.');
                return;
            }
            
            const eligibility = Order.checkReturnEligibility(order);
            if (!eligibility.eligible) {
                alert(eligibility.message);
                return;
            }
            
            localStorage.setItem('returnOrderId', orderId);
            window.location.href = '/account/return-order.html';
        } catch (error) {
            console.error('Error processing return:', error);
            alert('An error occurred while processing your return request.');
        }
    }

    /**
     * Check if an order is eligible for return.
     * @param {object} order
     * @returns {object}
     */
    static checkReturnEligibility(order) {
        const orderDate = new Date(order.DatePlaced);
        const currentDate = new Date();
        const daysDifference = (currentDate - orderDate) / (1000 * 60 * 60 * 24);
        
        if (daysDifference > 30) {
            return {
                eligible: false,
                message: 'This order is not eligible for return. Returns must be initiated within 30 days of purchase.'
            };
        }
        
        if (order.Status !== 'Ordered' && order.Status !== 'Shipped' && order.Status !== 'Delivered') {
            return {
                eligible: false,
                message: 'This order is not eligible for return at this time.'
            };
        }
        
        return { eligible: true, message: '' };
    }

    /**
     * Add click listeners to table headers for sorting and update chevron icons.
     */
    static setupTableSorting() {
        const table = document.querySelector('.table');
        if (!table) return;
        
        const ths = table.querySelectorAll('thead th');
        
        function updateSortIcons() {
            ths.forEach((th, idx) => {
                const icon = th.querySelector('.sort-chevron');
                if (icon) icon.remove();
                
                if (idx < Order.columnKeys.length && Order.columnKeys[idx] === Order.currentSort.column) {
                    const img = document.createElement('img');
                    img.className = 'sort-chevron';
                    img.src = Order.currentSort.asc ? '/assets/icons/chevron-arrow-up.svg' : '/assets/icons/chevron-arrow-down.svg';
                    img.alt = Order.currentSort.asc ? 'Sort ascending' : 'Sort descending';
                    img.style.width = '1em';
                    img.style.height = '1em';
                    img.style.marginLeft = '0.4em';
                    img.style.verticalAlign = 'middle';
                    th.appendChild(img);
                }
            });
        }
        
        ths.forEach((th, idx) => {
            if (idx < Order.columnKeys.length) {
                th.style.cursor = 'pointer';
                th.addEventListener('click', function () {
                    const col = Order.columnKeys[idx];
                    if (Order.currentSort.column === col) {
                        Order.currentSort.asc = !Order.currentSort.asc;
                    } else {
                        Order.currentSort.column = col;
                        Order.currentSort.asc = true;
                    }
                    Order.refreshOrdersTable();
                    updateSortIcons();
                });
            }
        });
        
        updateSortIcons();
    }

    /**
     * Load, sort, and render the orders table.
     */
    static async refreshOrdersTable() {
        const orders = await Order.loadUserOrders();
        Order.renderOrdersTable(Order.sortOrders(orders));
    }

    /**
     * Initialize the orders page.
     */
    static init() {
        Order.refreshOrdersTable();
        Order.setupTableSorting();
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    Order.init();
}); 