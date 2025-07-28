// Global variables
let currentSort = { column: 'OrderID', asc: true };                       // Current sort configuration

// Column keys in the order of the table
const columnKeys = [
    'OrderID', 'CustomerEmail', 'DatePlaced', 'TimePlaced', 'NumberOfItems', 'ProductsPrice', 'ShippingPrice', 'Tax', 'TotalPrice', 'Status'
];

// LOAD ALL ORDERS
// Description:   Load all orders from orders.json
// Inputs:        None
// Outputs:       Promise with orders array
// Side effects:  None
async function loadAllOrders() {
    try {
        const response = await fetch('/data/orders/orders.json');
        const orders = await response.json();
        
        // Ensure orders is an array
        const ordersArray = Array.isArray(orders) ? orders : [];
        
        // Sort orders by date (newest first)
        ordersArray.sort((a, b) => {
            const dateA = new Date(a.DatePlaced + ' ' + a.TimePlaced);
            const dateB = new Date(b.DatePlaced + ' ' + b.TimePlaced);
            return dateB - dateA;
        });
        
        return ordersArray;
    } catch (error) {
        console.error('Error loading orders:', error);
        return [];
    }
}

// UPDATE ORDER STATUS
// Description:   Update the status of an order
// Inputs:        orderId (string) - Order ID to update, newStatus (string) - New status value
// Outputs:       Promise with success boolean
// Side effects:  Updates order status in the backend
async function updateOrderStatus(orderId, newStatus) {
    try {
        const response = await fetch('/data/orders/orders.json');
        const orders = await response.json();
        
        const orderIndex = orders.findIndex(order => order.OrderID === orderId);
        if (orderIndex === -1) return false;
        
        // Update the order status
        orders[orderIndex].Status = newStatus;
        
        // Save updated orders using server endpoint
        const saveResponse = await fetch('/api/orders/update', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(orders)
        });
        
        return saveResponse.ok;
    } catch (error) {
        console.error('Error updating order status:', error);
        return false;
    }
}

// VIEW ORDER DETAILS
// Description:   View detailed information about a specific order
// Inputs:        orderId (string) - Order ID to view details for
// Outputs:       None
// Side effects:  Stores order ID in localStorage and redirects to order details page
function viewOrderDetails(orderId) {
    // Store the order ID in localStorage for the order details page
    localStorage.setItem('adminViewOrderId', orderId);
    window.location.href = '/admin/order-details.html';
}

// SORT ORDERS
// Description:   Sort orders array based on current sort configuration
// Inputs:        orders (array) - Array of order objects to sort
// Outputs:       Sorted array of orders
// Side effects:  None
function sortOrders(orders) {
    return orders.slice().sort((a, b) => {
        let aVal, bVal;
        
        if (currentSort.column === 'NumberOfItems') {
            aVal = Array.isArray(a.ItemsOrdered) ? a.ItemsOrdered.length : 0;
            bVal = Array.isArray(b.ItemsOrdered) ? b.ItemsOrdered.length : 0;
        } else if (currentSort.column === 'ProductsPrice') {
            aVal = Number(a.ProductsPrice);
            bVal = Number(b.ProductsPrice);
        } else if (currentSort.column === 'ShippingPrice') {
            aVal = Number(a.ShippingPrice);
            bVal = Number(b.ShippingPrice);
        } else if (currentSort.column === 'Tax') {
            aVal = Number(a.Tax);
            bVal = Number(b.Tax);
        } else if (currentSort.column === 'TotalPrice') {
            aVal = Number(a.TotalPrice);
            bVal = Number(b.TotalPrice);
        } else if (currentSort.column === 'DatePlaced') {
            aVal = new Date(a.DatePlaced + ' ' + a.TimePlaced);
            bVal = new Date(b.DatePlaced + ' ' + b.TimePlaced);
        } else {
            aVal = (a[currentSort.column] || '').toString().toLowerCase();
            bVal = (b[currentSort.column] || '').toString().toLowerCase();
        }
        
        if (aVal < bVal) return currentSort.asc ? -1 : 1;
        if (aVal > bVal) return currentSort.asc ? 1 : -1;
        return 0;
    });
}

// DISPLAY ORDERS
// Description:   Display orders in the table with filtering
// Inputs:        None
// Outputs:       None
// Side effects:  Updates the orders table body with filtered and sorted orders
async function displayOrders() {
    let orders = await loadAllOrders();
    const tbody = document.getElementById('orders-tbody');
    const statusFilter = document.getElementById('status-filter');
    
    // Apply status filter
    let filteredOrders = orders;
    if (statusFilter && statusFilter.value) {
        filteredOrders = orders.filter(order => order.Status === statusFilter.value);
    }
    
    // Sort orders
    const sortedOrders = sortOrders(filteredOrders);
    
    if (!tbody) {
        console.error('orders-tbody element not found');
        return;
    }
    
    tbody.innerHTML = '';
    
    if (sortedOrders.length === 0) {
        tbody.innerHTML = '<tr><td colspan="10" style="text-align:center;">No orders found.</td></tr>';
        return;
    }
    
    sortedOrders.forEach(order => {
        const tr = document.createElement('tr');
        tr.setAttribute('data-orderid', order.OrderID);
        
        tr.innerHTML = `
            <td>${order.OrderID}</td>
            <td>${order.CustomerEmail}</td>
            <td>${order.DatePlaced}</td>
            <td>${order.TimePlaced || 'N/A'}</td>
            <td>${Array.isArray(order.ItemsOrdered) ? order.ItemsOrdered.length : 0}</td>
            <td>$${Number(order.ProductsPrice).toFixed(2)}</td>
            <td>$${Number(order.ShippingPrice).toFixed(2)}</td>
            <td>$${Number(order.Tax).toFixed(2)}</td>
            <td>$${Number(order.TotalPrice).toFixed(2)}</td>
            <td>
                <select class="status-select" data-orderid="${order.OrderID}">
                    <option value="Pending" ${order.Status === 'Pending' ? 'selected' : ''}>Pending</option>
                    <option value="Processing" ${order.Status === 'Processing' ? 'selected' : ''}>Processing</option>
                    <option value="Shipped" ${order.Status === 'Shipped' ? 'selected' : ''}>Shipped</option>
                    <option value="Delivered" ${order.Status === 'Delivered' ? 'selected' : ''}>Delivered</option>
                    <option value="Cancelled" ${order.Status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
                </select>
            </td>
            <td class="actions-col">
                <button class="text-button square-button" title="View Details" data-action="view" data-orderid="${order.OrderID}">View</button>
            </td>
        `;
        tbody.appendChild(tr);
    });

    // Add event listeners for status changes and view details
    tbody.querySelectorAll('.status-select').forEach(select => {
        select.addEventListener('change', async function () {
            const orderId = this.getAttribute('data-orderid');
            const newStatus = this.value;
            
            const success = await updateOrderStatus(orderId, newStatus);
            if (!success) {
                alert('Failed to update order status. Please try again.');
                // Reset to previous value
                this.value = this.getAttribute('data-original-value') || newStatus;
            }
        });
    });

    tbody.querySelectorAll('button[data-action="view"]').forEach(btn => {
        btn.addEventListener('click', function () {
            const orderId = btn.getAttribute('data-orderid');
            viewOrderDetails(orderId);
        });
    });
}

// SETUP TABLE SORTING
// Description:   Setup click listeners for table headers to enable sorting
// Inputs:        None
// Outputs:       None
// Side effects:  Adds click event listeners to table headers
function setupTableSorting() {
    const table = document.querySelector('.table');
    if (!table) return;

    const ths = table.querySelectorAll('thead th');
    
    // UPDATE SORT ICONS
    // Description:   Update sort icons in table headers
    // Inputs:        None
    // Outputs:       None
    // Side effects:  Updates sort icons in table headers
    function updateSortIcons() {
        ths.forEach((th, idx) => {
            // Remove any existing icon
            const icon = th.querySelector('.sort-chevron');
            if (icon) icon.remove();
            
            // Add icon if this is the sorted column
            if (idx < columnKeys.length && columnKeys[idx] === currentSort.column) {
                const img = document.createElement('img');
                img.className = 'sort-chevron';
                img.src = currentSort.asc ? '/assets/icons/chevron-arrow-up.svg' : '/assets/icons/chevron-arrow-down.svg';
                img.alt = currentSort.asc ? 'Sort ascending' : 'Sort descending';
                th.appendChild(img);
            }
        });
    }

    ths.forEach((th, idx) => {
        if (idx >= columnKeys.length) return;
        
        th.addEventListener('click', function () {
            const column = columnKeys[idx];
            if (currentSort.column === column) {
                currentSort.asc = !currentSort.asc;
            } else {
                currentSort.column = column;
                currentSort.asc = true;
            }
            updateSortIcons();
            displayOrders();
        });
    });

    updateSortIcons();
}

// SETUP STATUS FILTER
// Description:   Setup status filter dropdown functionality
// Inputs:        None
// Outputs:       None
// Side effects:  Adds change event listener to status filter
function setupStatusFilter() {
    const statusFilter = document.getElementById('status-filter');
    if (statusFilter) {
        statusFilter.addEventListener('change', displayOrders);
    }
}

// Event listeners
document.addEventListener('DOMContentLoaded', function () {
    setupTableSorting();
    setupStatusFilter();
    displayOrders();
});
