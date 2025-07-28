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
    
    if (item.Price) {
        card.querySelector('.item-price-new').textContent = `$${item.Price.toFixed(2)}`;
    } else {
        card.querySelector('.item-price-new').textContent = '$0.00';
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
