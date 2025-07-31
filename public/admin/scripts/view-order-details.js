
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
// Side effects:  None
function formatColor(color) {
    if (Array.isArray(color)) {
        return `rgb(${color.join(',')})`;
    } else if (typeof color === 'string') {
        return color;
    }
    return 'N/A';
}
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
// Side effects:  Updates order summary form fields
function displayOrderSummary(order) {
    document.getElementById('order-id').value = order.OrderID;
    document.getElementById('customer-email').value = order.CustomerEmail;
    const datePlaced = new Date(order.DatePlaced).toLocaleDateString();
    document.getElementById('date-placed').value = datePlaced;
    document.getElementById('time-placed').value = order.TimePlaced || 'N/A';
    const statusInput = document.getElementById('order-status');
    statusInput.value = order.Status;
}
// Side effects:  Updates address form fields
function displayAddresses(order) {
    document.getElementById('shipping-address').value = order.ShippingAddress || 'No shipping address provided';
    document.getElementById('billing-address').value = order.BillingAddress || 'No billing address provided';
}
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
function displayOrderTotals(order) {
    document.getElementById('subtotal').value = `$${Number(order.ProductsPrice).toFixed(2)}`;
    document.getElementById('shipping').value = `$${Number(order.ShippingPrice).toFixed(2)}`;
    document.getElementById('tax').value = `$${Number(order.Tax).toFixed(2)}`;
    document.getElementById('total').value = `$${Number(order.TotalPrice).toFixed(2)}`;
}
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
async function loadAndDisplayOrderDetails() {
    const orderId = getOrderId();
    
    if (!orderId) {
        alert('No order ID found. Please go back to the orders page and try again.');
        window.location.href = '/admin/pages/orders.html';
        return;
    }
    
    const order = await loadOrderDetails(orderId);
    
    if (!order) {
        alert('Order not found. Please go back to the orders page and try again.');
        window.location.href = '/admin/pages/orders.html';
        return;
    }
    
    // Display all order information
    displayOrderSummary(order);
    displayAddresses(order);
    displayOrderItems(order);
    displayOrderTotals(order);
}
function setupEventListeners() {
    const updateStatusBtn = document.getElementById('update-status-btn');
    if (updateStatusBtn) {
        updateStatusBtn.addEventListener('click', updateOrderStatus);
    }
    const backBtn = document.getElementById('back-to-orders-btn');
    if (backBtn) {
        backBtn.addEventListener('click', function() {
            window.location.href = '/admin/pages/orders.html';
        });
    }
}       
document.addEventListener('DOMContentLoaded', function() {
    setupEventListeners();
    loadAndDisplayOrderDetails();
}); 