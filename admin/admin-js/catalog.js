// catalog.js

document.addEventListener('DOMContentLoaded', function () {
    // Helper to format sizes/quantities
    function formatSizesQuantity(sizesQuantity) {
        return Object.entries(sizesQuantity || {})
            .map(([size, qty]) => `${size}:${qty}`)
            .join(', ');
    }

    // Render table rows
    function renderTable(items) {
        const catalogTbody = document.getElementById('catalog-tbody');
        catalogTbody.innerHTML = '';
        items.forEach(item => {
            const tr = document.createElement('tr');
            tr.setAttribute('data-productid', item.ProductID);
            tr.innerHTML = `
                <td>${item.ProductID}</td>
                <td>${item.ProductName}</td>
                <td>${item.Description}</td>
                <td>${item.Category}</td>
                <td>$${item.Price.toFixed(2)}</td>
                <td>${formatSizesQuantity(item.SizesQuantity)}</td>
                <td></td>
                <td>
                    <span class="action-icon edit-icon" title="Edit" data-action="edit" data-productid="${item.ProductID}">&#9998;</span>
                    <span class="action-icon remove-icon" title="Remove" data-action="remove" data-productid="${item.ProductID}">&#128465;</span>
                </td>
            `;
            catalogTbody.appendChild(tr);
        });
    }

    // Load items from localStorage or JSON file
    function loadItems() {
        let items = [];
        try {
            items = JSON.parse(localStorage.getItem('catalogItems') || '[]');
        } catch {}
        if (items.length > 0) {
            renderTable(items);
        } else {
            // Fetch from JSON file
            fetch('../../data/items/items.json')
                .then(res => res.json())
                .then(json => {
                    items = json;
                    localStorage.setItem('catalogItems', JSON.stringify(items));
                    renderTable(items);
                });
        }
    }

    // New Item button
    const newItemBtn = document.getElementById('new-item-btn');
    if (newItemBtn) {
        newItemBtn.addEventListener('click', function () {
            window.location.href = 'new-item.html';
        });
    }

    // Remove and Edit buttons
    const catalogTbody = document.getElementById('catalog-tbody');
    if (catalogTbody) {
        catalogTbody.addEventListener('click', function (e) {
            const target = e.target;
            if (target.dataset.action === 'remove') {
                const productId = target.dataset.productid;
                // Send DELETE request to backend
                fetch(`/api/items/${encodeURIComponent(productId)}`, { method: 'DELETE' })
                    .then(res => res.json())
                    .then(data => {
                        if (data.success) {
                            // Remove row from table
                            const row = target.closest('tr');
                            if (row) row.remove();
                            // Remove from localStorage (simulate backend)
                            let items = JSON.parse(localStorage.getItem('catalogItems') || '[]');
                            items = items.filter(item => item.ProductID !== productId);
                            localStorage.setItem('catalogItems', JSON.stringify(items));
                        } else {
                            alert('Failed to delete item from server.');
                        }
                    })
                    .catch(() => alert('Failed to connect to server.'));
            } else if (target.dataset.action === 'edit') {
                const productId = target.dataset.productid;
                window.location.href = `new-item.html?edit=${encodeURIComponent(productId)}`;
            }
        });
    }

    loadItems();
});
