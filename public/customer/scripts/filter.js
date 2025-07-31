let categoryFilter = null;
let demographicFilter = null;
let brandFilter = null;
let priceFilter = null;
let sizeFilter = null;

function applyFilter(filterType, filterValue) {
    if (filterType === 'category') {
        categoryFilter = filterValue;
        updateFilterButtonState('category', filterValue);
    } else if (filterType === 'demographic') {
        demographicFilter = filterValue;
        updateFilterButtonState('demographic', filterValue);
    } else if (filterType === 'brand') {
        brandFilter = filterValue;
        updateFilterButtonState('brand', filterValue);
    } else if (filterType === 'price') {
        priceFilter = filterValue;
        updateFilterButtonState('price', filterValue);
    } else if (filterType === 'size') {
        sizeFilter = filterValue;
        updateFilterButtonState('size', filterValue);
    }
    filterItems();
}

function updateFilterButtonState(filterType, filterValue) {
    const button = document.querySelector(`[data-filter="${filterType}"]`);
    if (button) {
        if (filterValue !== null) {
            button.classList.add('active');
        } else {
            button.classList.remove('active');
        }
    }
}

function filterItems() {
    let filteredItems = [];
    for (let i = 0; i < allItems.length; i++) {
        let item = allItems[i];
        let shouldIncludeItem = true;
        if (categoryFilter !== null) {
            if (item.Category !== categoryFilter) {
                shouldIncludeItem = false;
            }
        }
        if (demographicFilter !== null) {
            if (item.Demographic !== demographicFilter) {
                shouldIncludeItem = false;
            }
        }
        if (brandFilter !== null) {
            if (item.Brand !== brandFilter) {
                shouldIncludeItem = false;
            }
        }
        if (priceFilter !== null) {
            const [minPrice, maxPrice] = priceFilter.split('-').map(Number);
            if (item.Price < minPrice || (maxPrice && item.Price > maxPrice)) {
                shouldIncludeItem = false;
            }
        }
        if (sizeFilter !== null) {
            if (!item.SizesQuantity || !item.SizesQuantity[sizeFilter]) {
                shouldIncludeItem = false;
            }
        }
        if (shouldIncludeItem) {
            filteredItems.push(item);
        }
    }
    if (typeof sortItems === 'function') {
        filteredItems = sortItems(filteredItems);
    }
    showItems(filteredItems);
}

function clearAllFilters() {
    categoryFilter = null;
    demographicFilter = null;
    brandFilter = null;
    priceFilter = null;
    sizeFilter = null;
    const allFilterButtons = document.querySelectorAll('.filter-btn');
    for (let i = 0; i < allFilterButtons.length; i++) {
        allFilterButtons[i].classList.remove('active');
    }
    filterItems();
}

function toggleDropdown(filterType) {
    const allFilterGroups = document.querySelectorAll('.filter-group');
    let targetFilterGroup = null;
    for (let i = 0; i < allFilterGroups.length; i++) {
        const filterBtn = allFilterGroups[i].querySelector('.filter-btn');
        if (filterBtn && filterBtn.getAttribute('data-filter') === filterType) {
            targetFilterGroup = allFilterGroups[i];
            break;
        }
    }
    const isCurrentOpen = targetFilterGroup && targetFilterGroup.classList.contains('open');
    for (let i = 0; i < allFilterGroups.length; i++) {
        allFilterGroups[i].classList.remove('open');
    }
    if (targetFilterGroup && !isCurrentOpen) {
        targetFilterGroup.classList.add('open');
    }
}

function setupFilterButtons() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    for (let i = 0; i < filterButtons.length; i++) {
        const button = filterButtons[i];
        const filterType = button.getAttribute('data-filter');
        button.addEventListener('click', function(e) {
            e.preventDefault();
            toggleDropdown(filterType);
        });
    }
}

function setupClearButton() {
    const clearButton = document.getElementById('clear-filters');
    if (clearButton) {
        clearButton.addEventListener('click', clearAllFilters);
    }
}

function initializeFilters(items) {
    allItems = items;
    setTimeout(() => {
        setupFilterButtons();
        setupClearButton();
        filterOptions();
        filterItems();
    }, 100);
}

function filterOptions() {
    categoryOptions();
    brandOptions();
    sizeOptions();
    demographicOptions();
    priceOptions();
    colorOptions();
    promotionsOptions();
}

function categoryOptions() {
    const categoryDiv = document.getElementById('category-options');
    if (!categoryDiv) return;
    categoryDiv.innerHTML = '';
    const categories = [];
    for (let i = 0; i < allItems.length; i++) {
        if (allItems[i].Category && !categories.includes(allItems[i].Category)) {
            categories.push(allItems[i].Category);
        }
    }
    for (let i = 0; i < categories.length; i++) {
        const label = document.createElement('label');
        label.className = 'filter-option';
        label.textContent = categories[i];
        label.onclick = function() {
            if (label.classList.contains('selected')) {
                label.classList.remove('selected');
                applyFilter('category', null);
                const allLabels = categoryDiv.querySelectorAll('label');
                for (let j = 0; j < allLabels.length; j++) {
                    allLabels[j].style.display = 'block';
                }
            } else {
                const allLabels = categoryDiv.querySelectorAll('label');
                for (let j = 0; j < allLabels.length; j++) {
                    allLabels[j].classList.remove('selected');
                }
                label.classList.add('selected');
                applyFilter('category', categories[i]);
                for (let j = 0; j < allLabels.length; j++) {
                    if (allLabels[j] !== label) {
                        allLabels[j].style.display = 'none';
                    }
                }
            }
        };
        categoryDiv.appendChild(label);
    }
}

function brandOptions() {
    const brandDiv = document.getElementById('brand-options');
    if (!brandDiv) return;
    brandDiv.innerHTML = '';
    const brands = [];
    for (let i = 0; i < allItems.length; i++) {
        if (allItems[i].Brand && !brands.includes(allItems[i].Brand)) {
            brands.push(allItems[i].Brand);
        }
    }
    for (let i = 0; i < brands.length; i++) {
        const label = document.createElement('label');
        label.className = 'filter-option';
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.value = brands[i];
        checkbox.onclick = function() {
            if (this.checked) {
                applyFilter('brand', brands[i]);
                const allLabels = brandDiv.querySelectorAll('label');
                for (let j = 0; j < allLabels.length; j++) {
                    if (allLabels[j] !== label) {
                        allLabels[j].style.display = 'none';
                    }
                }
            } else {
                applyFilter('brand', null);
                const allLabels = brandDiv.querySelectorAll('label');
                for (let j = 0; j < allLabels.length; j++) {
                    allLabels[j].style.display = 'block';
                }
            }
        };
        label.appendChild(checkbox);
        label.appendChild(document.createTextNode(' ' + brands[i]));
        brandDiv.appendChild(label);
    }
}

function sizeOptions() {
    const sizeDiv = document.getElementById('size-options');
    if (!sizeDiv) return;
    sizeDiv.innerHTML = '';
    const sizes = [];
    for (let i = 0; i < allItems.length; i++) {
        if (allItems[i].SizesQuantity) {
            const sizeKeys = Object.keys(allItems[i].SizesQuantity);
            for (let j = 0; j < sizeKeys.length; j++) {
                if (!sizes.includes(sizeKeys[j])) {
                    sizes.push(sizeKeys[j]);
                }
            }
        }
    }
    for (let i = 0; i < sizes.length; i++) {
        const label = document.createElement('label');
        label.className = 'filter-option';
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.value = sizes[i];
        checkbox.onclick = function() {
            if (this.checked) {
                applyFilter('size', sizes[i]);
                const allLabels = sizeDiv.querySelectorAll('label');
                for (let j = 0; j < allLabels.length; j++) {
                    if (allLabels[j] !== label) {
                        allLabels[j].style.display = 'none';
                    }
                }
            } else {
                applyFilter('size', null);                      
                const allLabels = sizeDiv.querySelectorAll('label');
                for (let j = 0; j < allLabels.length; j++) {
                    allLabels[j].style.display = 'block';
                }
            }
        };
        label.appendChild(checkbox);
        label.appendChild(document.createTextNode(' ' + sizes[i]));
        sizeDiv.appendChild(label);
    }
}

function demographicOptions() {
    const demographicDiv = document.getElementById('demographic-options');
    if (!demographicDiv) return;
    demographicDiv.innerHTML = '';
    const demographics = [];
    for (let i = 0; i < allItems.length; i++) {
        if (allItems[i].Demographic && !demographics.includes(allItems[i].Demographic)) {
            demographics.push(allItems[i].Demographic);
        }
    }
    for (let i = 0; i < demographics.length; i++) {
        const label = document.createElement('label');
        label.className = 'filter-option';
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.value = demographics[i];
        checkbox.onclick = function() {
            if (this.checked) {
                applyFilter('demographic', demographics[i]);
                const allLabels = demographicDiv.querySelectorAll('label');
                for (let j = 0; j < allLabels.length; j++) {
                    if (allLabels[j] !== label) {
                        allLabels[j].style.display = 'none';
                    }
                }
            } else {
                applyFilter('demographic', null);
                const allLabels = demographicDiv.querySelectorAll('label');
                for (let j = 0; j < allLabels.length; j++) {
                    allLabels[j].style.display = 'block';
                }
            }
        };
        label.appendChild(checkbox);
        label.appendChild(document.createTextNode(' ' + demographics[i]));
        demographicDiv.appendChild(label);
    }
}

function priceOptions() {
    const priceDiv = document.getElementById('price-options');
    if (!priceDiv) return;
    priceDiv.innerHTML = '';
    const priceRanges = [
        { value: '0-25', label: 'Under $25' },
        { value: '25-50', label: '$25 - $50' },
        { value: '50-100', label: '$50 - $100' },
        { value: '100-200', label: '$100 - $200' },
        { value: '200-', label: '$200+' }
    ];
    for (let i = 0; i < priceRanges.length; i++) {
        const label = document.createElement('label');
        label.className = 'filter-option';
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.value = priceRanges[i].value;
        checkbox.onclick = function() {
            if (this.checked) {
                applyFilter('price', priceRanges[i].value);
                const allLabels = priceDiv.querySelectorAll('label');
                for (let j = 0; j < allLabels.length; j++) {
                    if (allLabels[j] !== label) {
                        allLabels[j].style.display = 'none';
                    }
                }
            } else {
                applyFilter('price', null);
                const allLabels = priceDiv.querySelectorAll('label');
                for (let j = 0; j < allLabels.length; j++) {
                    allLabels[j].style.display = 'block';
                }
            }
        };
        label.appendChild(checkbox);
        label.appendChild(document.createTextNode(' ' + priceRanges[i].label));
        priceDiv.appendChild(label);
    }
}

function colorOptions() {
    const colorDiv = document.getElementById('color-options');
    if (!colorDiv) return;
    colorDiv.innerHTML = '';
    const colors = ['Red', 'Blue', 'Green', 'Black', 'White', 'Yellow', 'Purple', 'Orange'];
    for (let i = 0; i < colors.length; i++) {
        const label = document.createElement('label');
        label.className = 'filter-option';
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.value = colors[i];
        checkbox.onclick = function() {
            if (this.checked) {
                const allLabels = colorDiv.querySelectorAll('label');
                for (let j = 0; j < allLabels.length; j++) {
                    if (allLabels[j] !== label) {
                        allLabels[j].style.display = 'none';
                    }
                }
            } else {
                const allLabels = colorDiv.querySelectorAll('label');
                for (let j = 0; j < allLabels.length; j++) {
                    allLabels[j].style.display = 'block';
                }
            }
        };
        label.appendChild(checkbox);
        label.appendChild(document.createTextNode(' ' + colors[i]));
        colorDiv.appendChild(label);
    }
}

function promotionsOptions() {
    const promotionsDiv = document.getElementById('promotions-options');
    if (!promotionsDiv) return;
    promotionsDiv.innerHTML = '';
    const hasPromotions = allItems.some(item => item.HasPromotion);
    if (hasPromotions) {
        const label = document.createElement('label');
        label.className = 'filter-option';
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.value = 'promotions';
        checkbox.onclick = function() {
            if (this.checked) {
            } else {
            }
        };
        label.appendChild(checkbox);
        label.appendChild(document.createTextNode(' On Sale'));
        promotionsDiv.appendChild(label);
    } else {
        const label = document.createElement('label');
        label.className = 'filter-option';
        label.textContent = 'No promotions available';
        label.style.color = '#999';
        label.style.fontStyle = 'italic';
        promotionsDiv.appendChild(label);
    }
}

function navigateWithFilter(filterType, filterValue) {
    const existingFilters = localStorage.getItem('browseFilters');
    const filters = existingFilters ? JSON.parse(existingFilters) : {};
    if (filterType === 'category') {
        filters.category = [filterValue];
    } else if (filterType === 'demographic') {
        filters.demographic = [filterValue];
    } else if (filterType === 'brand') {
        filters.brand = [filterValue];
    }
    localStorage.setItem('browseFilters', JSON.stringify(filters));
    window.location.href = '/customer/pages/catalog/browse.html';
}

function navigateWithCategoryAndDemographic(category, demographic) {
    const filters = {
        category: [category],
        demographic: [demographic]
    };
    localStorage.setItem('browseFilters', JSON.stringify(filters));
    window.location.href = '/customer/pages/catalog/browse.html';
}

function navigateWithBrand(brand) {
    const filters = {
        brand: [brand]
    };
    localStorage.setItem('browseFilters', JSON.stringify(filters));
    window.location.href = '/customer/pages/catalog/browse.html';
}

document.addEventListener('DOMContentLoaded', function() {
    setupClearButton();
});




