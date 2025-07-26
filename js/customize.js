// Customize.js
// Customize class encapsulating all product customization logic

class Customize {
    /**
     * Parse the ?id=... from the URL.
     * @returns {string|null} itemId
     */
    static getItemIdFromUrl() {
        const params = new URLSearchParams(window.location.search);
        return params.get('id');
    }

    /**
     * Fetch items from items.json.
     * @returns {Promise<Array>} Array of item objects
     */
    static async fetchItems() {
        const res = await fetch('../data/items/items.json');
        return await res.json();
    }

    /**
     * Check if there's a logged in user from localStorage.
     * @returns {object|null} user object or null
     */
    static getLoggedInUser() {
        const user = localStorage.getItem('loggedInUser');
        return user ? JSON.parse(user) : null;
    }

    /**
     * Add item to user's cart in accounts.json.
     * @param {object} product
     * @param {string} selectedSize
     * @returns {Promise}
     */
    static async addToCart(product, selectedSize) {
        const user = Customize.getLoggedInUser();
        if (!user) {
            window.location.href = '/access/login.html';
            return;
        }

        try {
            // Create cart item
            const cartItem = {
                productId: product.ProductID,
                productName: product.ProductName,
                brand: product.Brand,
                category: product.Category,
                price: product.Price,
                color: product.Color,
                size: selectedSize,
                addedAt: new Date().toISOString()
            };

            // Send request to server endpoint
            const response = await fetch('/api/cart/add', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username: user.email,
                    cartItem: cartItem
                })
            });

            const result = await response.json();

            if (result.success) {
                alert('Item added to cart successfully!');
            } else {
                throw new Error(result.message || 'Failed to add item to cart');
            }
        } catch (error) {
            console.error('Error adding to cart:', error);
            alert('Failed to add item to cart. Please try again.');
        }
    }

    /**
     * Render vertical image thumbnails and set up click handlers.
     * @param {Array} imgs
     * @param {HTMLImageElement} mainImg
     */
    static renderThumbnails(imgs, mainImg) {
        const thumbs = document.getElementById('customize-thumbs');
        if (!thumbs) return;
        
        thumbs.innerHTML = '';
        imgs.forEach((src, i) => {
            const thumb = document.createElement('img');
            thumb.src = src;
            thumb.alt = 'Thumbnail';
            if (i === 0) thumb.classList.add('selected');
            thumb.onclick = () => {
                mainImg.src = src;
                thumbs.querySelectorAll('img').forEach(t => t.classList.remove('selected'));
                thumb.classList.add('selected');
            };
            thumbs.appendChild(thumb);
        });
    }

    /**
     * Render colorway swatches and set up click handlers.
     * @param {Array} colorways
     * @param {Function} onSelect
     */
    static renderColorways(colorways, onSelect) {
        const colorwaysDiv = document.getElementById('customize-colorways');
        if (!colorwaysDiv) return;
        
        colorwaysDiv.innerHTML = '';
        colorways.forEach((cw, i) => {
            const img = document.createElement('img');
            img.src = cw.img;
            img.alt = cw.name || 'Colorway';
            if (i === 0) img.classList.add('selected');
            img.onclick = () => onSelect(cw, img);
            colorwaysDiv.appendChild(img);
        });
        // Optionally add a 'Design Your Own' swatch
        const designOwn = document.createElement('div');
        designOwn.className = 'customize-design-own';
        designOwn.textContent = 'DESIGN YOUR OWN';
        colorwaysDiv.appendChild(designOwn);
    }

    /**
     * Render size grid with available/disabled states.
     * @param {object} sizesQuantity
     */
    static renderSizes(sizesQuantity) {
        const sizesDiv = document.getElementById('customize-sizes');
        if (!sizesDiv) return;
        
        sizesDiv.innerHTML = '';
        Object.entries(sizesQuantity).forEach(([size, quantity]) => {
            const btn = document.createElement('button');
            btn.className = 'customize-size-btn';
            btn.textContent = size;
            btn.disabled = quantity <= 0;
            if (quantity <= 0) {
                btn.title = 'Out of stock';
            }
            sizesDiv.appendChild(btn);
        });
    }

    /**
     * Initialize the customize page.
     */
    static async init() {
        const itemId = Customize.getItemIdFromUrl();
        const mainImg = document.getElementById('customize-main-img');
        if (!itemId || !mainImg) return;
        
        try {
            const items = await Customize.fetchItems();
            const item = items.find(i => i.ProductID === itemId);
            if (!item) throw new Error('Item not found');
            
            // Thumbnails
            const thumbnailImages = item.Images && item.Images.length > 0 
                ? item.Images.map(img => `../data/items/imgs/${item.ProductID}/${img}`)
                : ['../assets/placeholder.png'];
            Customize.renderThumbnails(thumbnailImages, mainImg);
            
            // Use first image from Images array or placeholder
            const imageSrc = item.Images && item.Images.length > 0 
                ? `../data/items/imgs/${item.ProductID}/${item.Images[0]}`
                : '../assets/placeholder.png';
            mainImg.src = imageSrc;
            mainImg.onerror = () => {
                mainImg.src = '../assets/placeholder.png';
            };
            
            // Badge (e.g., Highly Rated)
            const badge = document.getElementById('customize-badge');
            if (badge) {
                if (item.badge) {
                    badge.innerHTML = `<svg viewBox="0 0 24 24" style="vertical-align:middle;width:1.2em;height:1.2em;"><path fill="#222" d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg> ${item.badge}`;
                    badge.style.display = 'flex';
                } else {
                    badge.style.display = 'none';
                }
            }
            
            // Title, category, price, promo
            const titleElement = document.getElementById('customize-title');
            const categoryElement = document.getElementById('customize-category');
            const priceElement = document.getElementById('customize-price');
            const promoElement = document.getElementById('customize-promo');
            
            if (titleElement) titleElement.textContent = item.ProductName || 'Product Name Unavailable';
            if (categoryElement) categoryElement.textContent = item.Category || '';
            if (priceElement) priceElement.textContent = `$${item.Price ? item.Price.toFixed(2) : '0.00'}`;
            if (promoElement) promoElement.textContent = item.promo || '';
            
            // Colorways - For now, just show the color as a swatch
            if (item.Color) {
                const colorwaysContainer = document.querySelector('.customize-colorways');
                if (colorwaysContainer) {
                    colorwaysContainer.innerHTML = '';
                    const colorSwatch = document.createElement('div');
                    colorSwatch.className = 'color-swatch selected';
                    colorSwatch.style.backgroundColor = Array.isArray(item.Color) 
                        ? `rgb(${item.Color.join(',')})` 
                        : item.Color;
                    colorSwatch.style.width = '40px';
                    colorSwatch.style.height = '40px';
                    colorSwatch.style.borderRadius = '50%';
                    colorSwatch.style.border = '2px solid #333';
                    colorwaysContainer.appendChild(colorSwatch);
                }
            }
            
            // Sizes
            if (item.SizesQuantity) {
                Customize.renderSizes(item.SizesQuantity);
            }
        } catch (err) {
            if (mainImg) mainImg.src = '../assets/placeholder.png';
            const titleElement = document.getElementById('customize-title');
            if (titleElement) titleElement.textContent = 'Item not found.';
        }
    }

    /**
     * Initialize the product customization page with demo data.
     */
    static async initDemo() {
        try {
            const items = await Customize.fetchItems();
            // Find a product with images (for demo, pick the first with images)
            let product = items.find(item => item.Images && item.Images.length > 0) || items[0];
            if (!product) return;

            // Prepare image URLs (assuming images are in /data/items/imgs/ or adjust as needed)
            const imageBase = '/data/items/imgs/';
            const images = (product.Images || []).map(img => imageBase + img);

            // Main image and thumbnails
            const mainImage = document.getElementById('main-product-image');
            const thumbnailList = document.getElementById('thumbnail-list');
            if (images.length > 0) {
                mainImage.src = images[0];
                thumbnailList.innerHTML = '';
                images.forEach((imgSrc, idx) => {
                    const thumb = document.createElement('img');
                    thumb.src = imgSrc;
                    thumb.className = 'thumbnail-image';
                    thumb.alt = `Product thumbnail ${idx+1}`;
                    thumb.addEventListener('click', () => {
                        mainImage.src = imgSrc;
                    });
                    thumbnailList.appendChild(thumb);
                });
            } else {
                mainImage.src = '';
                thumbnailList.innerHTML = '<span>No images available</span>';
            }

            // Product info and size selection
            const infoDiv = document.getElementById('product-info');
            const sizes = product.SizesQuantity || {};
            const sizeOptions = Object.entries(sizes)
                .filter(([size, qty]) => qty > 0)
                .map(([size, qty]) => `<option value="${size}">${size}</option>`)
                .join('');
            
            // Color formatting
            let colorDisplay = '';
            if (Array.isArray(product.Color)) {
                // If color is an array of RGB
                colorDisplay = `<span style="display:inline-block;width:1.2em;height:1.2em;background:rgb(${product.Color.join(',')});border-radius:50%;vertical-align:middle;margin-right:0.5em;"></span>rgb(${product.Color.join(',')})`;
            } else if (typeof product.Color === 'string') {
                colorDisplay = product.Color;
            }
            
            // Demographic formatting
            let demographicDisplay = '';
            if (Array.isArray(product.Demographic)) {
                demographicDisplay = product.Demographic.join(', ');
            } else if (typeof product.Demographic === 'string') {
                demographicDisplay = product.Demographic;
            }
            
            infoDiv.innerHTML = `
                <h1>${product.ProductName || ''}</h1>
                <div><strong>Brand:</strong> ${product.Brand || ''}</div>
                <div class="product-price">$${Number(product.Price).toFixed(2)}</div>
                <div><strong>Category:</strong> ${product.Category || ''}</div>
                <div><strong>Demographic:</strong> ${demographicDisplay}</div>
                <div><strong>Brand:</strong> ${product.Brand || ''}</div>
                <div><strong>Color:</strong> ${colorDisplay}</div>
                <div style="margin-top:1em;"><strong>Description:</strong><br>${product.Description || ''}</div>
                <form id="size-form" class="form" style="margin-top:1.5em;">
                    <label for="size-select">Select Size:</label>
                    <select id="size-select" name="size">
                        ${sizeOptions}
                    </select>
                    <button type="submit" class="text-button">Add to Cart</button>
                </form>
            `;

            // Add event listener for form submission
            const form = document.getElementById('size-form');
            if (form) {
                form.addEventListener('submit', function(e) {
                    e.preventDefault();
                    const selectedSize = document.getElementById('size-select').value;
                    if (selectedSize) {
                        Customize.addToCart(product, selectedSize);
                    } else {
                        alert('Please select a size');
                    }
                });
            }
        } catch (error) {
            console.error('Error initializing demo:', error);
        }
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Check if we're on a specific product page (has id parameter)
    const itemId = Customize.getItemIdFromUrl();
    if (itemId) {
        Customize.init();
    } else {
        // Fall back to demo mode
        Customize.initDemo();
    }
});
