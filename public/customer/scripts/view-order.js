// view-order.js - Fetch and display order details

document.addEventListener('DOMContentLoaded', async function() {
    // Get orderId from URL
    const urlParams = new URLSearchParams(window.location.search);
    const orderId = urlParams.get('orderId');
    if (!orderId) {
        document.body.innerHTML = '<div style="text-align:center;padding:2rem;"><h1>Order not found</h1><p>No order ID provided.</p></div>';
        return;
    }

    // Fetch order details from backend
    let order = null;
    try {
        const response = await fetch(`/api/orders/order/${encodeURIComponent(orderId)}`);
        if (!response.ok) throw new Error('Order not found');
        order = await response.json();
    } catch (error) {
        document.body.innerHTML = '<div style="text-align:center;padding:2rem;"><h1>Order not found</h1><p>Could not load order details.</p></div>';
        return;
    }

    // Populate summary fields
    document.getElementById('order-id').textContent = order.OrderID || '';
    document.getElementById('order-date').textContent = order.DatePlaced || '';
    document.getElementById('order-time').textContent = order.TimePlaced || '';
    document.getElementById('order-status').textContent = order.Status || '';
    document.getElementById('order-subtotal').textContent = `$${(order.ProductsPrice || 0).toFixed(2)}`;
    document.getElementById('order-tax').textContent = `$${(order.Tax || 0).toFixed(2)}`;
    document.getElementById('order-shipping').textContent = `$${(order.ShippingPrice || 0).toFixed(2)}`;
    document.getElementById('order-total').innerHTML = `<strong>$${(order.TotalPrice || 0).toFixed(2)}</strong>`;

    // Populate address and card info
    document.getElementById('order-shipping-address').textContent = order.ShippingAddress || '';
    document.getElementById('order-billing-address').textContent = order.BillingAddress || '';
    // Card number is not stored in order for security, so show masked or N/A
    document.getElementById('order-card-number').textContent = '**** **** **** ' + (order.PaymentLast4 || 'N/A');

    // Populate items table
    const itemsTbody = document.getElementById('order-items-tbody');
    if (itemsTbody) {
        itemsTbody.innerHTML = (order.ItemsOrdered || []).map(item => `
            <tr>
                <td>${item.ProductName || ''}</td>
                <td>${item.Brand || ''}</td>
                <td>${item.Category || ''}</td>
                <td>$${(item.Price || 0).toFixed(2)}</td>
                <td>${item.size || ''}</td>
                <td>${item.quantity || 1}</td>
            </tr>
        `).join('');
    }

    // Back to Orders button
    const backBtn = document.getElementById('back-to-orders-btn');
    if (backBtn) {
        backBtn.addEventListener('click', function() {
            window.location.href = '/customer/account/orders.html';
        });
    }
}); 