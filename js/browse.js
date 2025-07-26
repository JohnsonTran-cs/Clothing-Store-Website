// Browse.js
// Browse class encapsulating all browse page item display logic

class Browse {
    /**
     * Fetch items from items.json.
     * @returns {Promise<Array>}
     */
    static async fetchItems() {
        const res = await fetch('../data/items/items.json');
        return await res.json();
    }

    /**
     * Create and configure item image element.
     * @param {object} item
     * @returns {HTMLImageElement}
     */
    static createItemImage(item) {
        const img = document.createElement('img');
        img.className = 'item-img';
        const imageSrc = item.Images && item.Images.length > 0 
            ? `../data/items/imgs/${item.ProductID}/${item.Images[0]}`
            : '../assets/placeholder.png';
        img.src = imageSrc;
        img.alt = item.ProductName || 'Product Image';
        img.onerror = () => {
            img.src = '../assets/placeholder.png';
        };
        return img;
    }

    /**
     * Create item title element.
     * @param {object} item
     * @returns {HTMLDivElement}
     */
    static createItemTitle(item) {
        const title = document.createElement('div');
        title.className = 'item-title';
        title.textContent = item.ProductName || 'Product Name Unavailable';
        return title;
    }

    /**
     * Create item price display element.
     * @param {object} item
     * @returns {HTMLDivElement}
     */
    static createItemPrices(item) {
        const prices = document.createElement('div');
        prices.className = 'item-prices';
        const price = item.Price ? item.Price.toFixed(2) : '0.00';
        prices.innerHTML = `<span class="item-price-new">$${price}</span>`;
        return prices;
    }

    /**
     * Create item brand element.
     * @param {object} item
     * @returns {HTMLDivElement}
     */
    static createItemBrand(item) {
        const brand = document.createElement('div');
        brand.className = 'item-brand';
        brand.textContent = item.Brand || '';
        return brand;
    }

    /**
     * Create item category element if category exists.
     * @param {object} item
     * @returns {HTMLDivElement|null}
     */
    static createItemCategory(item) {
        if (!item.Category) return null;
        const cat = document.createElement('div');
        cat.className = 'item-category';
        cat.textContent = item.Category;
        return cat;
    }

    /**
     * Create a DOM element for a single item card.
     * @param {object} item
     * @returns {HTMLDivElement}
     */
    static renderItemCard(item) {
        const card = document.createElement('div');
        card.className = 'item-card';
        card.style.cursor = 'pointer';
        card.onclick = () => {
            if (item.ProductID) {
                window.location.href = `../catalog/customize.html?id=${encodeURIComponent(item.ProductID)}`;
            }
        };
        card.appendChild(Browse.createItemImage(item));
        card.appendChild(Browse.createItemTitle(item));
        card.appendChild(Browse.createItemPrices(item));
        card.appendChild(Browse.createItemBrand(item));
        const category = Browse.createItemCategory(item);
        if (category) {
            card.appendChild(category);
        }
        return card;
    }

    /**
     * Render all items in the grid.
     * @param {Array} items
     */
    static renderItems(items) {
        const grid = document.getElementById('item-grid');
        if (!grid) return;
        grid.innerHTML = '';
        if (items.length === 0) {
            grid.innerHTML = '<div style="grid-column: 1 / -1; text-align: center; padding: 2rem; color: #666;">No items match your current filters.</div>';
            return;
        }
        items.forEach(item => {
            grid.appendChild(Browse.renderItemCard(item));
        });
    }

    /**
     * Update item display after filter manager initialization.
     */
    static updateFilterDisplay() {
        setTimeout(() => {
            if (window.filterManager) {
                window.filterManager.updateItemDisplay();
            }
        }, 100);
    }

    /**
     * Fetch and render items on page load.
     */
    static async loadItems() {
        try {
            const items = await Browse.fetchItems();
            Browse.renderItems(items);
            Browse.updateFilterDisplay();
        } catch (err) {
            const grid = document.getElementById('item-grid');
            if (grid) grid.innerHTML = '<p style="color:#e44;">Failed to load items.</p>';
        }
    }

    /**
     * Initialize the browse page.
     */
    static init() {
        Browse.loadItems();
        // Expose renderItems globally for filterManager compatibility
        window.renderItems = Browse.renderItems;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    Browse.init();
});
