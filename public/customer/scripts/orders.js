document.addEventListener('DOMContentLoaded', function() {
    const ordersTbody = document.getElementById('orders-tbody');
    if (ordersTbody) {
        loadOrders();
    }
});

async function loadOrders() {
    try {
        const user = getCurrentUser();
        if (!user) {
            displayOrders([], 'No user logged in');
            return;
        }

        const response = await fetch(`/api/orders/user/${encodeURIComponent(user.email)}`);
        if (!response.ok) throw new Error('Failed to fetch orders');
        const userOrders = await response.json();

        if (userOrders.length === 0) {
            displayOrders([], 'No orders found');
            return;
        }

        displayOrders(userOrders);
    } catch (error) {
        console.error('Error loading orders:', error);
        displayOrders([], 'Error loading orders');
    }
}

function displayOrders(orders, errorMessage = null) {
    const ordersTbody = document.getElementById('orders-tbody');
    if (!ordersTbody) return;

    if (errorMessage) {
        ordersTbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:#b22222;">${errorMessage}</td></tr>`;
        return;
    }

    if (orders.length === 0) {
        ordersTbody.innerHTML = '<tr><td colspan="7" style="text-align:center;">No orders found.</td></tr>';
        return;
    }

    const ordersHTML = orders.map(order => {
        const numItems = Array.isArray(order.ItemsOrdered) ? order.ItemsOrdered.length : 0;
        return `
            <tr>
                <td style="max-width: 120px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${order.OrderID}</td>
                <td style="max-width: 100px; white-space: nowrap;">${order.DatePlaced}</td>
                <td style="max-width: 80px; white-space: nowrap;">${order.TimePlaced}</td>
                <td style="max-width: 60px; text-align: right;">${numItems}</td>
                <td style="max-width: 90px; text-align: right;">$${(order.TotalPrice || 0).toFixed(2)}</td>
                <td style="max-width: 90px; white-space: nowrap;">${order.Status || ''}</td>
                <td style="max-width: 80px; text-align: center;"><a href="/customer/pages/account/view-order.html?orderId=${encodeURIComponent(order.OrderID)}" class="text-button">View</a></td>
            </tr>
        `;
    }).join('');

    ordersTbody.innerHTML = ordersHTML;
}

function getCurrentUser() {
    const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));
    if (!loggedInUser || !loggedInUser.email) {
        return null;
    }
    return loggedInUser;
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 1000;
        background-color: ${type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : '#007bff'};
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        animation: slideIn 0.3s ease;
    `;
                                
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
    `;
    document.head.appendChild(style);

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
        style.remove();
    }, 3000);
} 