let currentSort = { column: 'OrderID', asc: true };

const columnKeys = [
    'OrderID', 'CustomerEmail', 'DatePlaced', 'TimePlaced', 'NumberOfItems', 'ProductsPrice', 'ShippingPrice', 'Tax', 'TotalPrice', 'Status'
];

async function loadAllOrders() {
    try {
        const response = await fetch('/api/orders');
        const ordersArray = Array.isArray(orders) ? orders : [];
        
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

async function updateOrderStatus(orderId, newStatus) {
    try {
        const response = await fetch('/api/orders');
        const orders = await response.json();
        
        const orderIndex = orders.findIndex(order => order.OrderID === orderId);
        if (orderIndex === -1) return false;
        
        orders[orderIndex].Status = newStatus;
        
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

function viewOrderDetails(orderId) {
    localStorage.setItem('adminViewOrderId', orderId);
    window.location.href = '/admin/pages/view-order-details.html';
}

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

async function displayOrders() {
    let orders = await loadAllOrders();
    const tbody = document.getElementById('orders-tbody');
    const statusFilter = document.getElementById('status-filter');
    
    let filteredOrders = orders;
    if (statusFilter && statusFilter.value) {
        filteredOrders = orders.filter(order => order.Status === statusFilter.value);
    }
    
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

    tbody.querySelectorAll('.status-select').forEach(select => {
        select.setAttribute('data-original-value', select.value);
        
        select.addEventListener('change', async function () {
            const orderId = this.getAttribute('data-orderid');
            const newStatus = this.value;
            const originalValue = this.getAttribute('data-original-value');
            
            const success = await updateOrderStatus(orderId, newStatus);
            if (!success) {
                alert('Failed to update order status. Please try again.');
                this.value = originalValue;
            } else {
                this.setAttribute('data-original-value', newStatus);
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

function setupTableSorting() {
    const table = document.querySelector('.table');
    if (!table) return;

    const ths = table.querySelectorAll('thead th');
    
    function updateSortIcons() {
        ths.forEach((th, idx) => {
            const icon = th.querySelector('.sort-chevron');
            if (icon) icon.remove();
            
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

function setupStatusFilter() {
    const statusFilter = document.getElementById('status-filter');
    if (statusFilter) {
        statusFilter.addEventListener('change', displayOrders);
    }
}
            
document.addEventListener('DOMContentLoaded', function () {
    setupTableSorting();
    setupStatusFilter();
    displayOrders();
});
