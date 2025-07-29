// Fetch and display items in a simple grid

async function fetchItems() {
    const res = await fetch('/api/items');
    return res.json();
}

function setOrHide(element, value) {
    if (value) {
        element.textContent = value;
        element.style.display = '';
    } else {
        element.textContent = '';
        element.style.display = 'none';
    }
}

function createItemCard(item) {
    const template = document.getElementById('item-card-template');
    const card = template.content.cloneNode(true);
    const cardDiv = card.querySelector('.item-card');

    cardDiv.style.cursor = 'pointer';
    cardDiv.onclick = () => {
        if (item.SKU) {
            window.location.href = `../catalog/customize.html?id=${encodeURIComponent(item.SKU)}`;
        }
    };

    const img = card.querySelector('.item-img');
    if (item.Images && item.Images.length > 0) {
        // Look for images in the new item-imgs directory
        img.src = `/assets/item-imgs/${item.Images[0]}`;
    } else {
        img.src = '/assets/placeholder.png';
    }
    
    if (item.ProductName) {
        img.alt = item.ProductName;
    } else {
        img.alt = 'Product Image';
    }
    
    img.onerror = () => { img.src = '/assets/placeholder.png'; };

    if (item.ProductName) {
        card.querySelector('.item-title').textContent = item.ProductName;
    } else {
        card.querySelector('.item-title').textContent = 'Product Name Unavailable';
    }
    
    // Handle pricing with promotions
    const priceElement = card.querySelector('.item-price-new');
    if (item.HasPromotion && item.OriginalPrice) {
        // Show original price crossed out and discounted price
        priceElement.innerHTML = `
            <span style="text-decoration: line-through; font-weight: normal; color: #666;">$${item.OriginalPrice.toFixed(2)}</span>
            <span style="font-weight: bold; color: #e44; margin-left: 8px;">$${item.Price.toFixed(2)}</span>
        `;
        
        // Add promotion icon with circle background
        const promotionContainer = document.createElement('div');
        promotionContainer.style.cssText = `
            position: absolute;
            top: 8px;
            right: 8px;
            width: 32px;
            height: 32px;
            background: rgb(122, 92, 68);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10;
            box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        `;
        
        const promotionIcon = document.createElement('img');
        promotionIcon.src = '/assets/icons/promotion.svg';
        promotionIcon.alt = 'Promotion';
        promotionIcon.style.cssText = `
            width: 20px;
            height: 20px;
            filter: brightness(0) invert(1);
        `;
        
        promotionContainer.appendChild(promotionIcon);
        cardDiv.style.position = 'relative';
        cardDiv.appendChild(promotionContainer);
    } else {
        // Show regular price
        priceElement.textContent = `$${item.Price.toFixed(2)}`;
    }
    
    setOrHide(card.querySelector('.item-brand'), item.Brand);
    setOrHide(card.querySelector('.item-category'), item.Category);

    return card;
}

function renderItems(items) {
    const grid = document.getElementById('item-grid');
    if (!grid) return;
    
    if (items.length === 0) {
        grid.innerHTML = '<div style="grid-column: 1 / -1; text-align: center; padding: 2rem; color: #666;">No items match your current filters.</div>';
        return;
    }
    
    grid.innerHTML = '';
    items.forEach(item => grid.appendChild(createItemCard(item)));
}

async function loadItems() {
    try {
        const items = await fetchItems();
        renderItems(items);
        if (window.filterManager) {
            setTimeout(() => window.filterManager.updateItemDisplay(), 100);
        }
    } catch {
        const grid = document.getElementById('item-grid');
        if (grid) {
            grid.innerHTML = '<p style="color:#e44;">Failed to load items.</p>';
        }
    }
}

document.addEventListener('DOMContentLoaded', loadItems);
