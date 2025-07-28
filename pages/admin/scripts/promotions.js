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
    const sortedPromotions = sortPromotions(promotions);
    const tableBody = document.querySelector('#promotions-table tbody');
    
    if (!tableBody) {
        console.error('promotions-table tbody element not found');
        return;
    }
    
    tableBody.innerHTML = '';
    
    if (sortedPromotions.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="8" style="text-align:center;">No promotions found.</td></tr>';
        return;
    }
    
    sortedPromotions.forEach(promo => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${promo.promotionId || ''}</td>
            <td>${promo.name || ''}</td>
            <td>${promo.type || ''}</td>
            <td>${promo.start || ''}</td>
            <td>${promo.startTime || ''}</td>
            <td>${promo.end || ''}</td>
            <td>${promo.endTime || ''}</td>
            <td>${promo.rate != null ? promo.rate : ''}</td>
            <td>${promo.target || ''}</td>
            <td>
                <button class="text-button square-button" title="Edit" data-action="edit" data-promotionid="${promo.promotionId}">Edit</button>
                <button class="text-button square-button" title="Remove" data-action="remove" data-promotionid="${promo.promotionId}">Delete</button>
            </td>
        `;
        tableBody.appendChild(tr);
    });

    // Add event listeners for edit and delete buttons
    tableBody.querySelectorAll('button[data-action="remove"]').forEach(btn => {
        btn.addEventListener('click', function () {
            const promotionId = btn.getAttribute('data-promotionid');
            if (!window.confirm('Are you sure you want to delete this promotion? This action cannot be undone.')) return;
            
            // Send DELETE request to backend (not implemented here)
            // Remove row from table
            const row = btn.closest('tr');
            if (row) row.remove();
            // Optionally, update backend and reload table
        });
    });

    tableBody.querySelectorAll('button[data-action="edit"]').forEach(btn => {
        btn.addEventListener('click', function () {
            const promotionId = btn.getAttribute('data-promotionid');
            // Redirect to edit page (not implemented)
            // window.location.href = `edit-promotion.html?edit=${encodeURIComponent(promotionId)}`;
            alert('Edit functionality not implemented yet.');
        });
    });
}

// LOAD PROMOTIONS
// Description:   Load promotions from the promotions.json file
// Inputs:        None
// Outputs:       Promise that resolves to array of promotions
// Side effects:  None
function loadPromotions() {
    return fetch('../data/promotions/promotions.json')
        .then(res => res.json())
        .then(promotions => {
            console.log('Loaded', promotions.length, 'promotions');
            return promotions;
        })
        .catch(error => {
            console.error('Error loading promotions:', error);
            return [];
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
    setupTableSorting();
    setupAddPromotionButton();
    loadPromotions().then(promotions => renderTable(promotions));
}); 