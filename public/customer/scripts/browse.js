let allItems = [];
let sortType = null;

function getItems() {
    return fetch('/api/items')
        .then(function(response) {
            return response.json();
        });
}

function sortItems(items) {
    var sortedItems = items.slice();
    
    if (sortType === 'price-asc') {
        sortedItems.sort(function(a, b) {
            return a.Price - b.Price;
        });
    } else if (sortType === 'price-desc') {
        sortedItems.sort(function(a, b) {
            return b.Price - a.Price;
        });
    } else if (sortType === 'name-asc') {
        sortedItems.sort(function(a, b) {
            var nameA = a.ProductName || '';
            var nameB = b.ProductName || '';
            nameA = nameA.toLowerCase();
            nameB = nameB.toLowerCase();
            if (nameA < nameB) return -1;
            if (nameA > nameB) return 1;
            return 0;
        });
    } else if (sortType === 'name-desc') {
        sortedItems.sort(function(a, b) {
            var nameA = a.ProductName || '';
            var nameB = b.ProductName || '';
            nameA = nameA.toLowerCase();
            nameB = nameB.toLowerCase();
            if (nameA > nameB) return -1;
            if (nameA < nameB) return 1;
            return 0;
        });
    }
    
    return sortedItems;
}

function setupSorting() {
    var sortBtn = document.getElementById('sort-btn');
    var sortDropdown = document.getElementById('sort-dropdown');
    var sortOptions = document.querySelectorAll('.sort-option');
    
    if (!sortBtn || !sortDropdown) {
        return;
    }
    
    sortBtn.addEventListener('click', function(e) {
        e.preventDefault();
        
        if (sortType !== null) {
            sortType = null;
            sortBtn.classList.remove('active');
            var sortBtnText = sortBtn.querySelector('span');
            if (sortBtnText) {
                sortBtnText.textContent = 'SORT';
            }
            
            var sortedItems = sortItems(allItems);
            showItems(sortedItems);
        } else {
            sortDropdown.classList.toggle('show');
        }
    });
    
    for (var i = 0; i < sortOptions.length; i++) {
        sortOptions[i].addEventListener('click', function() {
            var sortTypeValue = this.getAttribute('data-sort');
            if (sortTypeValue) {
                sortType = sortTypeValue;
                sortBtn.classList.add('active');
                
                var sortBtnText = sortBtn.querySelector('span');
                if (sortBtnText) {
                    var optionText = this.querySelector('span').textContent;
                    sortBtnText.textContent = optionText.toUpperCase();
                }
                
                sortDropdown.classList.remove('show');
                
                var sortedItems = sortItems(allItems);
                showItems(sortedItems);
            }
        });
    }
    
    document.addEventListener('click', function(e) {
        if (!sortBtn.contains(e.target) && !sortDropdown.contains(e.target)) {
            sortDropdown.classList.remove('show');
        }
    });
}

function makeItemCard(item) {
    var hasPromotion = item.HasPromotion && item.OriginalPrice;
    var templateId;
    
    if (hasPromotion) {
        templateId = 'item-card-promotion';
    } else {
        templateId = 'item-card-normal';
    }
    
    var template = document.getElementById(templateId);
    var card = template.content.cloneNode(true);
    var cardDiv = card.querySelector('.item-card');

    cardDiv.onclick = function() {
        window.location.href = '/customer/pages/catalog/customize.html?id=' + item.SKU;
    };

    var img = card.querySelector('.item-img');
    if (item.Images && item.Images.length > 0) {
        img.src = '/assets/item-imgs/' + item.Images[0];
    } else {
        img.src = '/assets/placeholder.png';
    }
    img.alt = item.ProductName || 'Product Image';
    img.onerror = function() {
        img.src = '/assets/placeholder.png';
    };

    var titleElement = card.querySelector('.item-title');
    titleElement.textContent = item.ProductName || 'Product Name Unavailable';
    
    if (hasPromotion) {
        var originalPriceEl = card.querySelector('.item-price-original');
        var salePriceEl = card.querySelector('.item-price-sale');
        if (originalPriceEl) {
            originalPriceEl.textContent = '$' + item.OriginalPrice.toFixed(2);
        }
        if (salePriceEl) {
            salePriceEl.textContent = '$' + item.Price.toFixed(2);
        }
    } else {
        var priceElement = card.querySelector('.item-price-new');
        if (priceElement) {
            priceElement.textContent = '$' + item.Price.toFixed(2);
        }
    }

    var brandElement = card.querySelector('.item-brand');
    var categoryElement = card.querySelector('.item-category');
    
    if (brandElement) {
        brandElement.textContent = item.Brand || '';
    }
    
    if (categoryElement) {
        categoryElement.textContent = item.Category || '';
    }

    return card;
}

function showMessage(messageType) {
    var grid = document.getElementById('item-grid');
    if (!grid) {
        return;
    }
    
    var template = document.getElementById(messageType + '-message');
    var message = template.content.cloneNode(true);
    
    grid.innerHTML = '';
    grid.appendChild(message);
}

function showItems(items) {
    var grid = document.getElementById('item-grid');
    if (!grid) {
        console.error('item-grid element not found!');
        return;
    }
    
    grid.innerHTML = '';
    
    if (items.length === 0) {
        showMessage('no-items');
        return;
    }
    
    for (var i = 0; i < items.length; i++) {
        var itemCard = makeItemCard(items[i]);
        grid.appendChild(itemCard);
    }
}

window.showItems = showItems;
window.sortItems = sortItems;

function applyStoredFilters() {
    try {
        var storedFilters = localStorage.getItem('browseFilters');
        if (storedFilters) {
            var filters = JSON.parse(storedFilters);

            if (filters.demographic && filters.demographic.length > 0 && typeof applyFilter === 'function') {
                applyFilter('demographic', filters.demographic[0]);
            }
            
            if (filters.category && filters.category.length > 0 && typeof applyFilter === 'function') {
                applyFilter('category', filters.category[0]);
            }
            
            if (filters.brand && filters.brand.length > 0 && typeof applyFilter === 'function') {
                applyFilter('brand', filters.brand[0]);
            }
            
            if (filters.size && filters.size.length > 0 && typeof applyFilter === 'function') {
                applyFilter('size', filters.size[0]);
            }
            
            if (filters.color && filters.color.length > 0 && typeof applyFilter === 'function') {
                applyFilter('color', filters.color[0]);
            }
            
            if (filters.promotions && filters.promotions.length > 0 && typeof applyFilter === 'function') {
                applyFilter('promotions', filters.promotions[0]);
            }
            
            if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
                var minPrice = filters.minPrice || 0;
                var maxPrice = filters.maxPrice || '';
                var priceFilter = minPrice + '-' + maxPrice;
                if (typeof applyFilter === 'function') {
                    applyFilter('price', priceFilter);
                }
            }
            
            localStorage.removeItem('browseFilters');
        }
    } catch (error) {
        console.error('Error applying stored filters:', error);
        localStorage.removeItem('browseFilters');
    }
}

function loadItems() {
    getItems()
        .then(function(items) {
            allItems = items;
            if (typeof initializeFilters === 'function') {
                initializeFilters(items);
                applyStoredFilters();
            } else {
                var sortedItems = sortItems(items);
                showItems(sortedItems);
            }
            setupSorting();
        })
        .catch(function(error) {
            console.error('Error loading items:', error);
            showMessage('error');
        });
}
    
document.addEventListener('DOMContentLoaded', loadItems);
