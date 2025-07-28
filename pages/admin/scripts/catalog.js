// Global variables
let currentSort = { column: 'SKU', asc: true };                   // Current sort configuration

// Column keys in the order of the table
const columnKeys = [
    'SKU', 'ProductName', 'Description', 'Category', 'Price', 'SizesQuantity', 'Brand', 'Color', 'Demographic', 'Images'
];

// FORMAT SIZES QUANTITY
// Description:   Format sizes and quantities object into a readable string
// Inputs:        sizesQuantity (object) - Object containing size:quantity pairs
// Outputs:       Formatted string of sizes and quantities
// Side effects:  None
function formatSizesQuantity(sizesQuantity) {
    return Object.entries(sizesQuantity || {})
        .map(([size, qty]) => `${size}:${qty}`)
        .join(', ');
}

// SORT ITEMS
// Description:   Sort items array based on current sort configuration
// Inputs:        items (array) - Array of item objects to sort
// Outputs:       Sorted array of items
// Side effects:  None
function sortItems(items) {
    return items.slice().sort((a, b) => {
        let aVal = a[currentSort.column];
        let bVal = b[currentSort.column];
        
        // Special handling for Price
        if (currentSort.column === 'Price') {
            aVal = Number(aVal);
            bVal = Number(bVal);
            return currentSort.asc ? aVal - bVal : bVal - aVal;
        }
        
        // Special handling for SizesQuantity, Images, Color, Demographic
        if (currentSort.column === 'SizesQuantity') {
            aVal = Object.keys(aVal || {}).join(', ');
            bVal = Object.keys(bVal || {}).join(', ');
        } else if (currentSort.column === 'Images') {
            aVal = Array.isArray(aVal) ? aVal.join(', ') : (aVal || '');
            bVal = Array.isArray(bVal) ? bVal.join(', ') : (bVal || '');
        } else if (currentSort.column === 'Color') {
            aVal = Array.isArray(aVal) ? aVal.join(',') : (aVal || '');
            bVal = Array.isArray(bVal) ? bVal.join(',') : (bVal || '');
        } else if (currentSort.column === 'Demographic') {
            aVal = Array.isArray(aVal) ? aVal.join(',') : (aVal || '');
            bVal = Array.isArray(bVal) ? bVal.join(',') : (bVal || '');
        } else {
            aVal = (aVal || '').toString().toLowerCase();
            bVal = (bVal || '').toString().toLowerCase();
        }
        
        if (aVal < bVal) return currentSort.asc ? -1 : 1;
        if (aVal > bVal) return currentSort.asc ? 1 : -1;
        return 0;
    });
}

// FORMAT COLOR CELL
// Description:   Format color data for display in table cell
// Inputs:        color (string) - Color name or value
// Outputs:       HTML string for color cell
// Side effects:  None
function formatColorCell(color) {
    if (color) {
        return `<span style="display:inline-block;width:1.5em;height:1.5em;border-radius:0.3em;border:1px solid #ccc;vertical-align:middle;background:${color};margin-right:0.5em;"></span><span style="vertical-align:middle;">${color}</span>`;
    }
    return '';
}

// FORMAT IMAGES CELL
// Description:   Format images array for display in table cell
// Inputs:        images (array|string) - Images array or string
// Outputs:       Formatted images string
// Side effects:  None
function formatImagesCell(images) {
    if (Array.isArray(images)) {
        return images.join(', ');
    } else if (typeof images === 'string') {
        return images;
    }
    return '';
}

// FORMAT DEMOGRAPHIC CELL
// Description:   Format demographic array for display in table cell
// Inputs:        demographic (array|string) - Demographic array or string
// Outputs:       Formatted demographic string
// Side effects:  None
function formatDemographicCell(demographic) {
    if (Array.isArray(demographic)) {
        return demographic.join(', ');
    } else if (typeof demographic === 'string') {
        return demographic;
    }
    return '';
}

// RENDER TABLE
// Description:   Render items in the catalog table with sorting
// Inputs:        items (array) - Array of item objects to display
// Outputs:       None
// Side effects:  Updates the catalog table body with sorted items
function renderTable(items) {
    console.log('Rendering table with', items.length, 'items');
    
    const sortedItems = sortItems(items);
    const catalogTbody = document.getElementById('catalog-tbody');
    
    if (!catalogTbody) {
        console.error('catalog-tbody element not found');
        return;
    }
    
    catalogTbody.innerHTML = '';
    console.log('Adding', items.length, 'items to table');
    
    sortedItems.forEach(item => {
        const tr = document.createElement('tr');
        tr.setAttribute('data-sku', item.SKU);
        
        tr.innerHTML = `
            <td>${item.SKU}</td>
            <td>${item.ProductName}</td>
            <td>${item.Description}</td>
            <td>${item.Category}</td>
            <td>$${item.Price.toFixed(2)}</td>
            <td>${formatSizesQuantity(item.SizesQuantity)}</td>
            <td>${item.Brand || ''}</td>
            <td>${formatColorCell(item.Color)}</td>
            <td>${formatDemographicCell(item.Demographic)}</td>
            <td>${formatImagesCell(item.Images)}</td>
            <td class="actions-col">
                <button class="text-button square-button" title="Edit" data-action="edit" data-sku="${item.SKU}">Edit</button>
                <button class="text-button square-button" title="Remove" data-action="remove" data-sku="${item.SKU}">Delete</button>
            </td>
        `;
        catalogTbody.appendChild(tr);
    });

    // Add event listeners for edit and delete buttons
    catalogTbody.querySelectorAll('button[data-action="remove"]').forEach(btn => {
        btn.addEventListener('click', function () {
            const sku = btn.getAttribute('data-sku');
            const row = btn.closest('tr');
            const productName = row.querySelector('td:nth-child(2)').textContent; // Product Name column
            
            const confirmMessage = `Are you sure you want to delete "${productName}" (SKU: ${sku})?\n\nThis action cannot be undone.`;
            if (!window.confirm(confirmMessage)) return;
            
            deleteItem(sku);
        });
    });

    catalogTbody.querySelectorAll('button[data-action="edit"]').forEach(btn => {
        btn.addEventListener('click', function () {
            const sku = btn.getAttribute('data-sku');
            window.location.href = `/pages/admin/view/view-item.html?edit=${encodeURIComponent(sku)}`;
        });
    });
}

// LOAD ITEMS
// Description:   Load items from the server API
// Inputs:        None
// Outputs:       Promise that resolves to array of items
// Side effects:  None
function loadItems() {
    return fetch('/api/items')
        .then(res => {
            if (!res.ok) {
                throw new Error(`HTTP error! status: ${res.status}`);
            }
            return res.json();
        })
        .then(items => {
            console.log('Loaded', items.length, 'items from server');
            return items;
        })
        .catch(error => {
            console.error('Error loading items:', error);
            return [];
        });
}

// DELETE ITEM
// Description:   Delete an item from the server
// Inputs:        sku (string) - The SKU of the item to delete
// Outputs:       Promise that resolves to the result
// Side effects:  None
function deleteItem(sku) {
    console.log('Deleting item with SKU:', sku);
    
    return fetch(`/api/items/${sku}`, {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json'
        }
    })
    .then(res => {
        if (!res.ok) {
            throw new Error(`HTTP error! status: ${res.status}`);
        }
        return res.json();
    })
    .then(result => {
        if (result.success) {
            console.log('Item deleted successfully:', result.message);
            alert('Item deleted successfully!');
            // Reload the table to reflect changes
            loadItems().then(items => renderTable(items));
        } else {
            throw new Error(result.error || 'Failed to delete item');
        }
    })
    .catch(error => {
        console.error('Error deleting item:', error);
        alert('Error deleting item: ' + error.message);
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
            loadItems().then(items => renderTable(items));
        });
    });

    updateSortIcons();
}

// Event listeners
document.addEventListener('DOMContentLoaded', function () {
    console.log('Setting up catalog page...');
    setupTableSorting();
    loadItems().then(items => renderTable(items));
    console.log('Catalog page setup complete');
});
