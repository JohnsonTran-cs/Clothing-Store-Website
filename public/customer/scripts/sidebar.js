// sidebar.js - Filter functionality for browse page

class FilterManager {
    constructor() {
        this.allItems = [];
        this.filteredItems = [];
        this.activeFilters = {
            size: [],
            price: [],
            available: [],
            category: [],
            brand: [],
            color: [],
            deals: [],
            demographic: [],
            promotions: [],
            search: null
        };
        this.currentSort = 'sort'; // Default sort (shows "SORT" button)
        
        this.init();
    }

    async init() {
        await this.loadItems();
        this.setupEventListeners();
        this.populateFilterOptions();
        this.applyStoredFilters(); // Apply any stored filters from catalog pages
        await this.applyUrlPromotionFilter(); // Apply promotion filter from URL
        this.applyUrlSearchFilter(); // Apply search filter from URL
        this.updateFilterOptions();
        this.updateSortButtonText();
        this.updateSortOptionSelection();
        this.applySorting();
    }

    async loadItems() {
        try {
            const response = await fetch('/api/items');
            this.allItems = await response.json();
            this.filteredItems = [...this.allItems];
        } catch (error) {
            console.error('Error loading items:', error);
            this.allItems = [];
            this.filteredItems = [];
        }
    }

    setupEventListeners() {
        // Filter button click handlers
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                this.toggleFilterGroup(btn);
            });
        });

        // Filter option change handlers
        document.querySelectorAll('.filter-option input').forEach(input => {
            input.addEventListener('change', () => {
                this.handleFilterChange();
            });
        });

        // Clear filters button
        const clearBtn = document.getElementById('clear-filters');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                this.clearAllFilters();
            });
        }

        // Sort functionality
        this.setupSortEventListeners();
    }

    toggleFilterGroup(btn) {
        const filterGroup = btn.closest('.filter-group');
        const isOpen = filterGroup.classList.contains('open');
        
        // Close all other filter groups
        document.querySelectorAll('.filter-group').forEach(group => {
            group.classList.remove('open');
        });
        
        // Toggle current group
        if (!isOpen) {
            filterGroup.classList.add('open');
        }
    }

    populateFilterOptions() {
        this.populateSizeOptions();
        this.populateCategoryOptions();
        this.populateBrandOptions();
        this.populateColorOptions();
        this.populateDemographicOptions();
        this.populatePromotionsOptions();
    }

    populateSizeOptions() {
        const sizeOptions = document.getElementById('size-options');
        if (!sizeOptions) return;

        const sizes = new Set();
        this.allItems.forEach(item => {
            if (item.SizesQuantity) {
                Object.keys(item.SizesQuantity).forEach(size => {
                    sizes.add(size);
                });
            }
        });

        sizeOptions.innerHTML = '';
        Array.from(sizes).sort().forEach(size => {
            const label = document.createElement('label');
            label.className = 'filter-option';
            label.innerHTML = `
                <input type="checkbox" value="${size}">
                ${size}
            `;
            sizeOptions.appendChild(label);
        });

        // Add event listeners to new checkboxes
        sizeOptions.querySelectorAll('input').forEach(input => {
            input.addEventListener('change', () => {
                this.handleFilterChange();
            });
        });
    }

    populateCategoryOptions() {
        const categoryOptions = document.getElementById('category-options');
        if (!categoryOptions) return;

        const categories = new Set();
        this.allItems.forEach(item => {
            if (item.Category) {
                categories.add(item.Category);
            }
        });

        categoryOptions.innerHTML = '';
        Array.from(categories).sort().forEach(category => {
            const label = document.createElement('label');
            label.className = 'filter-option';
            label.innerHTML = `
                <input type="checkbox" value="${category}">
                ${category}
            `;
            categoryOptions.appendChild(label);
        });

        // Add event listeners to new checkboxes
        categoryOptions.querySelectorAll('input').forEach(input => {
            input.addEventListener('change', () => {
                this.handleFilterChange();
            });
        });
    }

    populateBrandOptions() {
        const brandOptions = document.getElementById('brand-options');
        if (!brandOptions) return;

        const brands = new Set();
        this.allItems.forEach(item => {
            if (item.Brand) {
                brands.add(item.Brand);
            }
        });

        brandOptions.innerHTML = '';
        Array.from(brands).sort().forEach(brand => {
            const label = document.createElement('label');
            label.className = 'filter-option';
            label.innerHTML = `
                <input type="checkbox" value="${brand}">
                ${brand}
            `;
            brandOptions.appendChild(label);
        });

        // Add event listeners to new checkboxes
        brandOptions.querySelectorAll('input').forEach(input => {
            input.addEventListener('change', () => {
                this.handleFilterChange();
            });
        });
    }

    populateColorOptions() {
        const colorOptions = document.getElementById('color-options');
        if (!colorOptions) return;

        const colors = new Set();
        this.allItems.forEach(item => {
            if (item.Color) {
                if (Array.isArray(item.Color)) {
                    const rgb = `rgb(${item.Color.join(',')})`;
                    colors.add(rgb);
                } else {
                    colors.add(item.Color);
                }
            }
        });

        colorOptions.innerHTML = '';
        Array.from(colors).sort().forEach(color => {
            const label = document.createElement('label');
            label.className = 'filter-option';
            label.innerHTML = `
                <input type="checkbox" value="${color}">
                <span class="color-swatch" style="background-color: ${color}"></span>
                ${color}
            `;
            colorOptions.appendChild(label);
        });

        // Add event listeners to new checkboxes
        colorOptions.querySelectorAll('input').forEach(input => {
            input.addEventListener('change', () => {
                this.handleFilterChange();
            });
        });
    }

    populateDemographicOptions() {
        const demographicOptions = document.getElementById('demographic-options');
        if (!demographicOptions) return;

        const demographics = new Set();
        this.allItems.forEach(item => {
            if (item.Demographic) {
                if (Array.isArray(item.Demographic)) {
                    item.Demographic.forEach(demo => demographics.add(demo));
                } else {
                    demographics.add(item.Demographic);
                }
            }
        });

        demographicOptions.innerHTML = '';
        Array.from(demographics).sort().forEach(demographic => {
            const label = document.createElement('label');
            label.className = 'filter-option';
            label.innerHTML = `
                <input type="checkbox" value="${demographic}">
                ${demographic}
            `;
            demographicOptions.appendChild(label);
        });

        // Add event listeners to new checkboxes
        demographicOptions.querySelectorAll('input').forEach(input => {
            input.addEventListener('change', () => {
                this.handleFilterChange();
            });
        });
    }

    populatePromotionsOptions() {
        const promotionsOptions = document.getElementById('promotions-options');
        if (!promotionsOptions) return;

        // Set a placeholder initially
        promotionsOptions.innerHTML = '<div style="color: #666; font-style: italic; padding: 0.5rem;">Loading promotions...</div>';

        // Fetch promotions asynchronously
        fetch('/api/promotions')
            .then(response => response.json())
            .then(promotions => {
                // Filter only active promotions
                const activePromotions = promotions.filter(promotion => promotion.isActive);
                
                if (activePromotions.length === 0) {
                    promotionsOptions.innerHTML = '<div style="color: #666; font-style: italic; padding: 0.5rem;">No active promotions</div>';
                    return;
                }

                promotionsOptions.innerHTML = '';
                
                activePromotions.forEach(promotion => {
                    const optionDiv = document.createElement('label');
                    optionDiv.className = 'promotion-option';
                    
                    // Create the display text based on promotion type
                    let displayText = promotion.name;
                    let detailsText = '';
                    
                    if (promotion.type === 'all') {
                        detailsText = `All Items | ${promotion.rate}% off`;
                    } else if (promotion.type === 'brand') {
                        detailsText = `${promotion.target} | ${promotion.rate}% off`;
                    } else if (promotion.type === 'category') {
                        detailsText = `${promotion.target} | ${promotion.rate}% off`;
                    } else if (promotion.type === 'sku') {
                        detailsText = `${promotion.target} | ${promotion.rate}% off`;
                    }
                    
                    optionDiv.innerHTML = `
                        <input type="checkbox" value="${promotion.promotionId}">
                        <div class="promotion-option-content">
                            <div class="promotion-name">${displayText}</div>
                            <div class="promotion-details">${detailsText}</div>
                        </div>
                    `;
                    
                    // Add event listener
                    const checkbox = optionDiv.querySelector('input');
                    checkbox.addEventListener('change', () => {
                        this.handleFilterChange();
                    });
                    
                    promotionsOptions.appendChild(optionDiv);
                });
            })
            .catch(error => {
                console.error('Error loading promotions:', error);
                promotionsOptions.innerHTML = '<div style="color: #e44; padding: 0.5rem;">Failed to load promotions</div>';
            });
    }

    handleFilterChange() {
        this.collectActiveFilters();
        this.applyFilters();
        this.applySorting(); // Apply sorting after filtering
        this.updateFilterOptions();
        this.updateFilterButtons();
        this.updateClearButton();
    }

    collectActiveFilters() {
        // Reset active filters
        Object.keys(this.activeFilters).forEach(key => {
            this.activeFilters[key] = [];
        });

        // Collect checked checkboxes from regular filter options
        document.querySelectorAll('.filter-option input:checked').forEach(input => {
            const filterType = input.closest('.filter-options').id.replace('-options', '');
            this.activeFilters[filterType].push(input.value);
        });

        // Collect checked checkboxes from promotion options
        document.querySelectorAll('.promotion-option input:checked').forEach(input => {
            const filterType = input.closest('.filter-options').id.replace('-options', '');
            this.activeFilters[filterType].push(input.value);
        });
    }

    applyFilters() {
        this.filteredItems = this.allItems.filter(item => {
            return this.passesAllFilters(item);
        });

        // Update the display
        this.updateItemDisplay();
    }

    passesAllFilters(item) {
        // Size filter
        if (this.activeFilters.size.length > 0) {
            const itemSizes = Object.keys(item.SizesQuantity || {});
            const hasMatchingSize = this.activeFilters.size.some(size => 
                itemSizes.includes(size)
            );
            if (!hasMatchingSize) return false;
        }

        // Price filter
        if (this.activeFilters.price.length > 0) {
            const itemPrice = item.Price || 0;
            const hasMatchingPrice = this.activeFilters.price.some(priceRange => {
                const [min, max] = this.parsePriceRange(priceRange);
                return itemPrice >= min && (max === null || itemPrice <= max);
            });
            if (!hasMatchingPrice) return false;
        }

        // Available filter
        if (this.activeFilters.available.length > 0) {
            const totalQuantity = Object.values(item.SizesQuantity || {}).reduce((sum, qty) => sum + qty, 0);
            const hasMatchingAvailability = this.activeFilters.available.some(availability => {
                if (availability === 'in-stock') return totalQuantity > 0;
                if (availability === 'low-stock') return totalQuantity > 0 && totalQuantity <= 5;
                return false;
            });
            if (!hasMatchingAvailability) return false;
        }

        // Category filter
        if (this.activeFilters.category.length > 0) {
            if (!this.activeFilters.category.includes(item.Category)) return false;
        }

        // Brand filter
        if (this.activeFilters.brand.length > 0) {
            if (!this.activeFilters.brand.includes(item.Brand)) return false;
        }

        // Color filter
        if (this.activeFilters.color.length > 0) {
            const itemColor = Array.isArray(item.Color) ? `rgb(${item.Color.join(',')})` : item.Color;
            if (!this.activeFilters.color.includes(itemColor)) return false;
        }

        // Deals filter (placeholder - no deals data in current items)
        if (this.activeFilters.deals.length > 0) {
            // For now, skip deals filter as there's no deals data
            return false;
        }

        // Demographic filter
        if (this.activeFilters.demographic.length > 0) {
            const itemDemographics = Array.isArray(item.Demographic) ? item.Demographic : [item.Demographic];
            const hasMatchingDemographic = this.activeFilters.demographic.some(demo => 
                itemDemographics.includes(demo)
            );
            if (!hasMatchingDemographic) return false;
        }

        // Promotions filter
        if (this.activeFilters.promotions.length > 0) {
            // For promotion filters, show all items that have any promotion applied
            // This is because all items can have promotions, and the best promotion is applied to each item
            if (!item.HasPromotion) {
                return false;
            }
        }

        // Search filter
        if (this.activeFilters.search) {
            const searchQuery = this.activeFilters.search.toLowerCase();
            const searchableFields = [
                item.ProductName || '',
                item.Brand || '',
                item.Category || '',
                item.Description || '',
                item.Color || '',
                item.Demographic || ''
            ];
            
            const hasMatch = searchableFields.some(field => 
                field.toLowerCase().includes(searchQuery)
            );
            
            if (!hasMatch) {
                return false;
            }
        }

        return true;
    }

    parsePriceRange(priceRange) {
        if (priceRange === '200+') {
            return [200, null];
        }
        const [min, max] = priceRange.split('-').map(Number);
        return [min, max];
    }

    updateItemDisplay() {
        // Trigger the browse.js to re-render with filtered items
        if (window.renderItems) {
            window.renderItems(this.filteredItems);
        }
    }

    updateFilterOptions() {
        // Update available options based on current filtered items
        this.updateSizeOptions();
        this.updateCategoryOptions();
        this.updateBrandOptions();
        this.updateColorOptions();
        this.updateDemographicOptions();
        this.updatePromotionsOptions();
    }

    updateSizeOptions() {
        const sizeOptions = document.getElementById('size-options');
        if (!sizeOptions) return;

        const availableSizes = new Set();
        this.filteredItems.forEach(item => {
            if (item.SizesQuantity) {
                Object.keys(item.SizesQuantity).forEach(size => {
                    availableSizes.add(size);
                });
            }
        });

        // Update checkboxes
        sizeOptions.querySelectorAll('.filter-option').forEach(option => {
            const checkbox = option.querySelector('input');
            const size = checkbox.value;
            if (!availableSizes.has(size)) {
                option.style.opacity = '0.5';
                checkbox.disabled = true;
            } else {
                option.style.opacity = '1';
                checkbox.disabled = false;
            }
        });
    }

    updateCategoryOptions() {
        const categoryOptions = document.getElementById('category-options');
        if (!categoryOptions) return;

        const availableCategories = new Set();
        this.filteredItems.forEach(item => {
            if (item.Category) {
                availableCategories.add(item.Category);
            }
        });

        categoryOptions.querySelectorAll('.filter-option').forEach(option => {
            const checkbox = option.querySelector('input');
            const category = checkbox.value;
            if (!availableCategories.has(category)) {
                option.style.opacity = '0.5';
                checkbox.disabled = true;
            } else {
                option.style.opacity = '1';
                checkbox.disabled = false;
            }
        });
    }

    updateBrandOptions() {
        const brandOptions = document.getElementById('brand-options');
        if (!brandOptions) return;

        const availableBrands = new Set();
        this.filteredItems.forEach(item => {
            if (item.Brand) {
                availableBrands.add(item.Brand);
            }
        });

        brandOptions.querySelectorAll('.filter-option').forEach(option => {
            const checkbox = option.querySelector('input');
            const brand = checkbox.value;
            if (!availableBrands.has(brand)) {
                option.style.opacity = '0.5';
                checkbox.disabled = true;
            } else {
                option.style.opacity = '1';
                checkbox.disabled = false;
            }
        });
    }

    updateColorOptions() {
        const colorOptions = document.getElementById('color-options');
        if (!colorOptions) return;

        const availableColors = new Set();
        this.filteredItems.forEach(item => {
            if (item.Color) {
                const color = Array.isArray(item.Color) ? `rgb(${item.Color.join(',')})` : item.Color;
                availableColors.add(color);
            }
        });

        colorOptions.querySelectorAll('.filter-option').forEach(option => {
            const checkbox = option.querySelector('input');
            const color = checkbox.value;
            if (!availableColors.has(color)) {
                option.style.opacity = '0.5';
                checkbox.disabled = true;
            } else {
                option.style.opacity = '1';
                checkbox.disabled = false;
            }
        });
    }

    updateDemographicOptions() {
        const demographicOptions = document.getElementById('demographic-options');
        if (!demographicOptions) return;

        const availableDemographics = new Set();
        this.filteredItems.forEach(item => {
            if (item.Demographic) {
                if (Array.isArray(item.Demographic)) {
                    item.Demographic.forEach(demo => availableDemographics.add(demo));
                } else {
                    availableDemographics.add(item.Demographic);
                }
            }
        });

        demographicOptions.querySelectorAll('.filter-option').forEach(option => {
            const checkbox = option.querySelector('input');
            const demographic = checkbox.value;
            if (!availableDemographics.has(demographic)) {
                option.style.opacity = '0.5';
                checkbox.disabled = true;
            } else {
                option.style.opacity = '1';
                checkbox.disabled = false;
            }
        });
    }

    updatePromotionsOptions() {
        const promotionsOptions = document.getElementById('promotions-options');
        if (!promotionsOptions) return;

        // Get all promotion options
        const promotionOptions = promotionsOptions.querySelectorAll('.promotion-option');
        
        promotionOptions.forEach(option => {
            const checkbox = option.querySelector('input');
            const promotionId = checkbox.value;
            
            // Check if any filtered items have this promotion
            const hasItemsWithPromotion = this.filteredItems.some(item => 
                item.HasPromotion && item.Promotion && item.Promotion.promotionId === promotionId
            );
            
            if (!hasItemsWithPromotion) {
                option.style.opacity = '0.5';
                checkbox.disabled = true;
            } else {
                option.style.opacity = '1';
                checkbox.disabled = false;
            }
        });
    }

    updateFilterButtons() {
        document.querySelectorAll('.filter-btn').forEach(btn => {
            const filterType = btn.dataset.filter;
            const hasActiveFilters = this.activeFilters[filterType].length > 0;
            
            if (hasActiveFilters) {
                btn.classList.add('has-active-filters');
            } else {
                btn.classList.remove('has-active-filters');
            }
        });
    }

    updateClearButton() {
        const clearBtn = document.getElementById('clear-filters');
        if (!clearBtn) return;

        const hasAnyFilters = Object.values(this.activeFilters).some(filters => 
            Array.isArray(filters) ? filters.length > 0 : filters !== null
        );
        clearBtn.disabled = !hasAnyFilters;
    }

    clearAllFilters() {
        // Uncheck all checkboxes from regular filter options
        document.querySelectorAll('.filter-option input:checked').forEach(input => {
            input.checked = false;
        });

        // Uncheck all checkboxes from promotion options
        document.querySelectorAll('.promotion-option input:checked').forEach(input => {
            input.checked = false;
        });

        // Reset active filters
        Object.keys(this.activeFilters).forEach(key => {
            if (key === 'search') {
                this.activeFilters[key] = null;
            } else {
                this.activeFilters[key] = [];
            }
        });

        // Reset filtered items
        this.filteredItems = [...this.allItems];

        // Update display
        this.applySorting(); // Apply sorting after clearing filters
        this.updateFilterOptions();
        this.updateFilterButtons();
        this.updateClearButton();

        // Close all filter groups
        document.querySelectorAll('.filter-group').forEach(group => {
            group.classList.remove('open');
        });
    }

    applyStoredFilters() {
        const storedFilters = localStorage.getItem('browseFilters');
        if (!storedFilters) return;

        try {
            const filterPrefs = JSON.parse(storedFilters);
            
            // Apply stored filters
            Object.keys(filterPrefs).forEach(filterType => {
                if (filterPrefs[filterType] && Array.isArray(filterPrefs[filterType])) {
                    this.activeFilters[filterType] = filterPrefs[filterType];
                    
                    // Check the corresponding checkboxes
                    filterPrefs[filterType].forEach(value => {
                        const checkbox = document.querySelector(`input[value="${value}"]`);
                        if (checkbox) {
                            checkbox.checked = true;
                        }
                    });
                }
            });

            // Clear stored filters after applying them
            localStorage.removeItem('browseFilters');
            
            // Apply the filters
            this.applyFilters();
            this.updateFilterButtons();
            this.updateClearButton();
            
        } catch (error) {
            console.error('Error applying stored filters:', error);
            localStorage.removeItem('browseFilters');
        }
    }

    async applyUrlPromotionFilter() {
        const urlParams = new URLSearchParams(window.location.search);
        const promotionId = urlParams.get('promotion');
        
        if (promotionId) {
            // Wait for promotions to be loaded by checking if the promotions options exist
            let attempts = 0;
            const maxAttempts = 50; // Wait up to 5 seconds
            
            while (attempts < maxAttempts) {
                const promotionCheckbox = document.querySelector(`input[value="${promotionId}"]`);
                if (promotionCheckbox) {
                    promotionCheckbox.checked = true;
                    this.activeFilters.promotions = [promotionId];
                    this.applyFilters();
                    this.updateFilterButtons();
                    this.updateClearButton();
                    
                    // Open the promotions filter group to show it's active
                    const promotionsFilterGroup = document.querySelector('[data-filter="promotions"]').closest('.filter-group');
                    if (promotionsFilterGroup) {
                        promotionsFilterGroup.classList.add('open');
                    }
                    break;
                }
                
                // Wait 100ms before trying again
                await new Promise(resolve => setTimeout(resolve, 100));
                attempts++;
            }
        }
    }

    applyUrlSearchFilter() {
        const urlParams = new URLSearchParams(window.location.search);
        const searchQuery = urlParams.get('search');
        
        if (searchQuery) {
            this.activeFilters.search = searchQuery;
            this.applyFilters();
            this.updateFilterButtons();
            this.updateClearButton();
        }
    }

    setupSortEventListeners() {
        const sortBtn = document.getElementById('sort-btn');
        const sortDropdown = document.getElementById('sort-dropdown');

        if (sortBtn && sortDropdown) {
            // Toggle dropdown on button click
            sortBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleSortDropdown();
            });

            // Handle sort option clicks
            sortDropdown.querySelectorAll('.sort-option').forEach(option => {
                option.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const sortType = option.dataset.sort;
                    this.setSort(sortType);
                    this.toggleSortDropdown();
                });
            });

            // Close dropdown when clicking outside
            document.addEventListener('click', (e) => {
                if (!sortBtn.contains(e.target) && !sortDropdown.contains(e.target)) {
                    this.closeSortDropdown();
                }
            });
        }
    }

    toggleSortDropdown() {
        const sortDropdown = document.getElementById('sort-dropdown');
        const sortBtn = document.getElementById('sort-btn');
        
        if (sortDropdown && sortBtn) {
            const isOpen = sortDropdown.classList.contains('show');
            
            if (isOpen) {
                this.closeSortDropdown();
            } else {
                this.openSortDropdown();
            }
        }
    }

    openSortDropdown() {
        const sortDropdown = document.getElementById('sort-dropdown');
        const sortBtn = document.getElementById('sort-btn');
        const sortContainer = document.querySelector('.sort-container');
        
        if (sortDropdown && sortBtn) {
            sortDropdown.classList.add('show');
            sortBtn.classList.add('active');
            if (sortContainer) {
                sortContainer.classList.add('open');
            }
        }
    }

    closeSortDropdown() {
        const sortDropdown = document.getElementById('sort-dropdown');
        const sortBtn = document.getElementById('sort-btn');
        const sortContainer = document.querySelector('.sort-container');
        
        if (sortDropdown && sortBtn) {
            sortDropdown.classList.remove('show');
            sortBtn.classList.remove('active');
            if (sortContainer) {
                sortContainer.classList.remove('open');
            }
        }
    }

    setSort(sortType) {
        this.currentSort = sortType;
        this.updateSortButtonText();
        this.updateSortOptionSelection();
        this.applySorting();
    }

    updateSortButtonText() {
        const sortBtn = document.getElementById('sort-btn');
        if (!sortBtn) return;

        const sortTexts = {
            'relevance': 'SORT',
            'price-asc': 'PRICE: LOW TO HIGH',
            'price-desc': 'PRICE: HIGH TO LOW',
            'name-asc': 'NAME: A TO Z',
            'name-desc': 'NAME: Z TO A'
        };

        const text = sortTexts[this.currentSort] || 'SORT';
        sortBtn.innerHTML = `${text} <span class="chevron">&#10095;</span>`;
        
        // Apply transparent styling when showing "SORT" or "RELEVANCE"
        if (this.currentSort === 'sort' || this.currentSort === 'relevance') {
            sortBtn.classList.add('transparent');
        } else {
            sortBtn.classList.remove('transparent');
        }
    }

    updateSortOptionSelection() {
        const sortDropdown = document.getElementById('sort-dropdown');
        if (!sortDropdown) return;

        // Remove all selected classes
        sortDropdown.querySelectorAll('.sort-option').forEach(option => {
            option.classList.remove('selected');
        });

        // Add selected class to current sort option
        const currentOption = sortDropdown.querySelector(`[data-sort="${this.currentSort}"]`);
        if (currentOption) {
            currentOption.classList.add('selected');
        }
    }

    applySorting() {
        if (!this.filteredItems || this.filteredItems.length === 0) return;

        const sortedItems = [...this.filteredItems].sort((a, b) => {
            switch (this.currentSort) {
                case 'price-asc':
                    return (a.Price || 0) - (b.Price || 0);
                
                case 'price-desc':
                    return (b.Price || 0) - (a.Price || 0);
                
                case 'name-asc':
                    return (a.ProductName || '').localeCompare(b.ProductName || '');
                
                case 'name-desc':
                    return (b.ProductName || '').localeCompare(a.ProductName || '');
                
                case 'relevance':
                    return this.calculateRelevance(b) - this.calculateRelevance(a);
                
                default:
                    return 0;
            }
        });

        this.filteredItems = sortedItems;
        this.updateItemDisplay();
    }

    calculateRelevance(item) {
        // Simple relevance scoring based on various factors
        let score = 0;
        
        // Items with images get higher relevance
        if (item.Images && item.Images.length > 0) {
            score += 10;
        }
        
        // Items with more sizes available get higher relevance
        if (item.SizesQuantity) {
            const availableSizes = Object.values(item.SizesQuantity).reduce((sum, qty) => sum + qty, 0);
            score += Math.min(availableSizes, 20); // Cap at 20 points
        }
        
        // Items with descriptions get higher relevance
        if (item.Description && item.Description.length > 10) {
            score += 5;
        }
        
        // Items with brand information get higher relevance
        if (item.Brand) {
            score += 3;
        }
        
        // Items with demographic information get higher relevance
        if (item.Demographic) {
            score += 2;
        }
        
        return score;
    }
}

// Initialize filter manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.filterManager = new FilterManager();
}); 