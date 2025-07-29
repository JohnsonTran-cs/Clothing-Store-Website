// GET ORDER ID FROM LOCAL STORAGE
// Description:   Get the order ID from localStorage
// Inputs:        None
// Outputs:       order ID string or null
// Side effects:  None
function getOrderId() {
    return localStorage.getItem('adminViewOrderId');
}

// LOAD ORDER DETAILS
// Description:   Load specific order details from orders.json
// Inputs:        orderId (string) - Order ID to load details for
// Outputs:       Promise with order object or null
// Side effects:  None
async function loadOrderDetails(orderId) {
    try {
        const response = await fetch('/api/orders');
        const orders = await response.json();
        
        const order = orders.find(o => o.OrderID === orderId);
        return order || null;
    } catch (error) {
        console.error('Error loading order details:', error);
        return null;
    }
}

// FORMAT COLOR DISPLAY
// Description:   Format color array or string for display
// Inputs:        color (array|string) - Color data to format
// Outputs:       formatted color string
// Side effects:  None
function formatColor(color) {
    if (Array.isArray(color)) {
        return `rgb(${color.join(',')})`;
    } else if (typeof color === 'string') {
        return color;
    }
    return 'N/A';
}

// FORMAT IMAGES DISPLAY
// Description:   Format images array for display
// Inputs:        images (array) - Images array to format
// Outputs:       formatted images string
// Side effects:  None
function formatImages(images) {
    if (Array.isArray(images) && images.length > 0) {
        if (images.length === 1) {
            return images[0];
        } else {
            return `${images.length} images`;
        }
    }
    return 'No images';
}

// DISPLAY ORDER SUMMARY
// Description:   Display order summary information
// Inputs:        order (object) - Order object to display
// Outputs:       None
// Side effects:  Updates order summary form fields
function displayOrderSummary(order) {
    document.getElementById('order-id').value = order.OrderID;
    document.getElementById('customer-email').value = order.CustomerEmail;
    
    // Format date
    const datePlaced = new Date(order.DatePlaced).toLocaleDateString();
    document.getElementById('date-placed').value = datePlaced;
    
    document.getElementById('time-placed').value = order.TimePlaced || 'N/A';
    
    // Set status dropdown or input
    const statusInput = document.getElementById('order-status');
    statusInput.value = order.Status;
}

// DISPLAY ADDRESSES
// Description:   Display shipping and billing addresses
// Inputs:        order (object) - Order object containing address data
// Outputs:       None
// Side effects:  Updates address form fields
function displayAddresses(order) {
    document.getElementById('shipping-address').value = order.ShippingAddress || 'No shipping address provided';
    document.getElementById('billing-address').value = order.BillingAddress || 'No billing address provided';
}

// DISPLAY ORDER ITEMS
// Description:   Display order items in table
// Inputs:        order (object) - Order object containing items data
// Outputs:       None
// Side effects:  Updates order items table body
function displayOrderItems(order) {
    const tbody = document.getElementById('order-items-tbody');
    
    if (!order.ItemsOrdered || order.ItemsOrdered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align: center;">No items found</td></tr>';
        return;
    }

    tbody.innerHTML = '';
    
    order.ItemsOrdered.forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.ProductID || item.SKU || 'N/A'}</td>
            <td>${item.ProductName || 'N/A'}</td>
            <td>${item.Brand || 'N/A'}</td>
            <td>${item.Category || 'N/A'}</td>
            <td>${item.SelectedSize || item.size || 'N/A'}</td>
            <td>${formatColor(item.Color)}</td>
            <td>$${Number(item.Price).toFixed(2)}</td>
            <td>${formatImages(item.Images || item.Image)}</td>
            <td>${item.quantity || 1}</td>
        `;
        tbody.appendChild(row);
    });
}

// DISPLAY ORDER TOTALS
// Description:   Display order totals and pricing information
// Inputs:        order (object) - Order object containing pricing data
// Outputs:       None
// Side effects:  Updates order totals form fields
function displayOrderTotals(order) {
    document.getElementById('subtotal').value = `$${Number(order.ProductsPrice).toFixed(2)}`;
    document.getElementById('shipping').value = `$${Number(order.ShippingPrice).toFixed(2)}`;
    document.getElementById('tax').value = `$${Number(order.Tax).toFixed(2)}`;
    document.getElementById('total').value = `$${Number(order.TotalPrice).toFixed(2)}`;
}

// UPDATE ORDER STATUS
// Description:   Update the status of the current order
// Inputs:        None
// Outputs:       None
// Side effects:  Updates order status in backend and displays result
async function updateOrderStatus() {
    const orderId = getOrderId();
    const newStatus = document.getElementById('order-status').value;
    
    if (!orderId) {
        alert('No order ID found. Please go back to the orders page and try again.');
        return;
    }
    
    try {
        const response = await fetch('/api/orders');
        const orders = await response.json();
        
        const orderIndex = orders.findIndex(order => order.OrderID === orderId);
        if (orderIndex === -1) {
            alert('Order not found in database.');
            return;
        }
        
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
        
        if (saveResponse.ok) {
            alert('Order status updated successfully!');
        } else {
            alert('Failed to update order status. Please try again.');
        }
    } catch (error) {
        console.error('Error updating order status:', error);
        alert('Error updating order status. Please try again.');
    }
}

// LOAD AND DISPLAY ORDER DETAILS
// Description:   Load order details and display them on the page
// Inputs:        None
// Outputs:       None
// Side effects:  Loads order data and updates all display elements
async function loadAndDisplayOrderDetails() {
    const orderId = getOrderId();
    
    if (!orderId) {
        alert('No order ID found. Please go back to the orders page and try again.');
        window.location.href = '/admin/orders.html';
        return;
    }
    
    const order = await loadOrderDetails(orderId);
    
    if (!order) {
        alert('Order not found. Please go back to the orders page and try again.');
        window.location.href = '/admin/orders.html';
        return;
    }
    
    // Display all order information
    displayOrderSummary(order);
    displayAddresses(order);
    displayOrderItems(order);
    displayOrderTotals(order);
}

// SETUP EVENT LISTENERS
// Description:   Setup event listeners for the order details page
// Inputs:        None
// Outputs:       None
// Side effects:  Adds event listeners to form elements
function setupEventListeners() {
    // Update status button
    const updateStatusBtn = document.getElementById('update-status-btn');
    if (updateStatusBtn) {
        updateStatusBtn.addEventListener('click', updateOrderStatus);
    }
    
    // Back to orders button
    const backBtn = document.getElementById('back-to-orders-btn');
    if (backBtn) {
        backBtn.addEventListener('click', function() {
            window.location.href = '/admin/orders.html';
        });
    }
}

// Event listeners
document.addEventListener('DOMContentLoaded', function() {
    setupEventListeners();
    loadAndDisplayOrderDetails();
}); 