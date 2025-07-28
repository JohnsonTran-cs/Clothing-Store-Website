// orders.js - Display user's orders in the orders table

document.addEventListener('DOMContentLoaded', async function() {
    const ordersTbody = document.getElementById('orders-tbody');
    if (!ordersTbody) return;

    // Get logged-in user
    const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));
    if (!loggedInUser || !loggedInUser.email) {
        ordersTbody.innerHTML = '<tr><td colspan="7" style="text-align:center;">No orders found. Please log in.</td></tr>';
        return;
    }
    const userEmail = loggedInUser.email;

    // Fetch user's orders from backend
    let userOrders = [];
    try {
        const response = await fetch(`/api/orders/user/${encodeURIComponent(userEmail)}`);
        if (!response.ok) throw new Error('Failed to fetch orders');
        userOrders = await response.json();
    } catch (error) {
        ordersTbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:#b22222;">Error loading orders.</td></tr>`;
        return;
    }

    if (!userOrders.length) {
        ordersTbody.innerHTML = '<tr><td colspan="7" style="text-align:center;">No orders found.</td></tr>';
        return;
    }

    // Populate table using table.css styles
    ordersTbody.innerHTML = userOrders.map(order => {
        const numItems = Array.isArray(order.ItemsOrdered) ? order.ItemsOrdered.length : 0;
        return `
            <tr>
                <td style="max-width: 120px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${order.OrderID}</td>
                <td style="max-width: 100px; white-space: nowrap;">${order.DatePlaced}</td>
                <td style="max-width: 80px; white-space: nowrap;">${order.TimePlaced}</td>
                <td style="max-width: 60px; text-align: right;">${numItems}</td>
                <td style="max-width: 90px; text-align: right;">$${(order.TotalPrice || 0).toFixed(2)}</td>
                <td style="max-width: 90px; white-space: nowrap;">${order.Status || ''}</td>
                <td style="max-width: 80px; text-align: center;"><a href="/customer/account/view-order.html?orderId=${encodeURIComponent(order.OrderID)}" class="text-button">View</a></td>
            </tr>
        `;
    }).join('');
}); 