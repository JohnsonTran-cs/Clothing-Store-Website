// Global variables
let currentSort = { column: 'name', asc: true };                          // Current sort configuration

// Column keys in the order of the table
const columnKeys = [
    'promotionId', 'name', 'type', 'start', 'startTime', 'end', 'endTime', 'rate', 'target'
];

// SORT PROMOTIONS
// Description:   Sort promotions array based on current sort configuration
// Inputs:        promotions (array) - Array of promotion objects to sort
// Outputs:       Sorted array of promotions
// Side effects:  None
function sortPromotions(promotions) {
    return promotions.slice().sort((a, b) => {
        let aVal = a[currentSort.column];
        let bVal = b[currentSort.column];
        
        if (currentSort.column === 'rate') {
            aVal = Number(aVal);
            bVal = Number(bVal);
            return currentSort.asc ? aVal - bVal : bVal - aVal;
        }
        
        aVal = (aVal || '').toString().toLowerCase();
        bVal = (bVal || '').toString().toLowerCase();
        
        if (aVal < bVal) return currentSort.asc ? -1 : 1;
        if (aVal > bVal) return currentSort.asc ? 1 : -1;
        return 0;
    });
}

// RENDER TABLE
// Description:   Render promotions in the promotions table with sorting
// Inputs:        promotions (array) - Array of promotion objects to display
// Outputs:       None
// Side effects:  Updates the promotions table body with sorted promotions
function renderTable(promotions) {
    console.log('Rendering table with', promotions.length, 'promotions');
    
    const sortedPromotions = sortPromotions(promotions);
    const promotionsTbody = document.getElementById('promotions-tbody');
    
    if (!promotionsTbody) {
        console.error('promotions-tbody element not found');
        return;
    }
    
    promotionsTbody.innerHTML = '';
    console.log('Adding', promotions.length, 'promotions to table');
    
    if (sortedPromotions.length === 0) {
        promotionsTbody.innerHTML = '<tr><td colspan="10" style="text-align:center;">No promotions found.</td></tr>';
        return;
    }
    
    sortedPromotions.forEach(promo => {
        const tr = document.createElement('tr');
        tr.setAttribute('data-promotionid', promo.promotionId);
        
        tr.innerHTML = `
            <td>${promo.promotionId || ''}</td>
            <td>${promo.name || 'N/A'}</td>
            <td>${promo.type || ''}</td>
            <td>${promo.start || ''}</td>
            <td>${promo.startTime || ''}</td>
            <td>${promo.end || ''}</td>
            <td>${promo.endTime || ''}</td>
            <td>${promo.rate != null ? promo.rate + '%' : ''}</td>
            <td>${promo.target || 'N/A'}</td>
            <td>
                <button class="text-button square-button" title="Edit" data-action="edit" data-promotionid="${promo.promotionId}">Edit</button>
                <button class="text-button square-button delete-button" title="Remove" data-action="remove" data-promotionid="${promo.promotionId}">Delete</button>
            </td>
        `;
        promotionsTbody.appendChild(tr);
    });

    // Add event listeners for edit and delete buttons
    promotionsTbody.querySelectorAll('button[data-action="remove"]').forEach(btn => {
        btn.addEventListener('click', function () {
            const promotionId = btn.getAttribute('data-promotionid');
            const row = btn.closest('tr');
            const promotionName = row.querySelector('td:nth-child(2)').textContent; // Name column
            
            const confirmMessage = `Are you sure you want to delete "${promotionName}" (ID: ${promotionId})?\n\nThis action cannot be undone.`;
            if (!window.confirm(confirmMessage)) return;
            
            deletePromotion(promotionId);
        });
    });

    promotionsTbody.querySelectorAll('button[data-action="edit"]').forEach(btn => {
        btn.addEventListener('click', function () {
            const promotionId = btn.getAttribute('data-promotionid');
            window.location.href = `/admin/view/view-promotion.html?edit=${encodeURIComponent(promotionId)}`;
        });
    });
}

// LOAD PROMOTIONS
// Description:   Load promotions from the server API
// Inputs:        None
// Outputs:       Promise that resolves to array of promotions
// Side effects:  None
function loadPromotions() {
    console.log('Loading promotions from server...');
    
    return fetch('/api/promotions')
        .then(res => {
            if (!res.ok) {
                throw new Error(`HTTP error! status: ${res.status}`);
            }
            return res.json();
        })
        .then(promotions => {
            console.log('Loaded', promotions.length, 'promotions from server');
            return promotions;
        })
        .catch(error => {
            console.error('Error loading promotions:', error);
            return [];
        });
}

// DELETE PROMOTION
// Description:   Delete a promotion from the server
// Inputs:        promotionId (string) - ID of the promotion to delete
// Outputs:       Promise that resolves when deletion is complete
// Side effects:  Removes promotion from server and updates table
function deletePromotion(promotionId) {
    console.log('Deleting promotion with ID:', promotionId);
    
    return fetch(`/api/promotions/${promotionId}`, {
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
            console.log('Promotion deleted successfully:', result.message);
            alert('Promotion deleted successfully!');
            // Reload the table to reflect changes
            loadPromotions().then(promotions => renderTable(promotions));
        } else {
            throw new Error(result.error || 'Failed to delete promotion');
        }
    })
    .catch(error => {
        console.error('Error deleting promotion:', error);
        alert('Error deleting promotion: ' + error.message);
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
            loadPromotions().then(promotions => renderTable(promotions));
        });
    });

    updateSortIcons();
}

// SETUP ADD PROMOTION BUTTON
// Description:   Setup click listener for the add promotion button
// Inputs:        None
// Outputs:       None
// Side effects:  Adds click event listener to add promotion button
function setupAddPromotionButton() {
    const addBtn = document.getElementById('add-promotion-btn');
    if (addBtn) {
        addBtn.addEventListener('click', function () {
            window.location.href = 'new-promotion.html';
        });
    }
}

// Event listeners
document.addEventListener('DOMContentLoaded', function () {
    console.log('Setting up promotions page...');
    setupTableSorting();
    loadPromotions().then(promotions => renderTable(promotions));
    console.log('Promotions page setup complete');
}); 