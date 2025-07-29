// customize.js - Product customization page functionality

let currentItem = null;
let selectedSize = null;
let selectedSizeQuantity = 0;

// Get item ID from URL parameters
function getItemIdFromUrl() {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('id');
}

// Fetch item data from API
async function fetchItemData(itemId) {
    try {
        const response = await fetch(`/api/items/${itemId}`);
        if (!response.ok) {
            throw new Error('Item not found');
        }
        return await response.json();
    } catch (error) {
        console.error('Error fetching item:', error);
        return null;
    }
}

// Display item information
function displayItemInfo(item) {
    const productInfo = document.getElementById('product-info');
    if (!productInfo || !item) return;

    // Handle pricing with promotions
    let priceHTML = '';
    if (item.HasPromotion && item.OriginalPrice) {
        priceHTML = `
            <div class="product-price">
                <span style="text-decoration: line-through; font-weight: normal; color: #666;">$${item.OriginalPrice.toFixed(2)}</span>
                <span style="font-weight: bold; color: #e44; margin-left: 8px;">$${(item.Price || 0).toFixed(2)}</span>
            </div>
        `;
    } else {
        priceHTML = `<div class="product-price">$${(item.Price || 0).toFixed(2)}</div>`;
    }

    productInfo.innerHTML = `
        <h1 class="product-title">${item.ProductName || 'Product Name Unavailable'}</h1>
        <div class="product-brand">${item.Brand || 'Brand Unavailable'}</div>
        <div class="product-category">${item.Category || 'Category Unavailable'}</div>
        ${priceHTML}
        <div class="product-description">${item.Description || 'No description available'}</div>
        <div class="product-color">Color: ${item.Color || 'Color Unavailable'}</div>
        <div class="product-demographic">For: ${item.Demographic || 'All'}</div>
        
        <div class="size-selection">
            <h3>Select Size</h3>
            <div class="size-options" id="size-options">
                ${generateSizeOptions(item.SizesQuantity)}
            </div>
        </div>
        
        <div class="quantity-selection">
            <h3>Quantity</h3>
            <div class="quantity-controls">
                <button type="button" id="decrease-quantity" disabled>-</button>
                <input type="number" id="quantity" value="0" min="0" max="0" disabled>
                <button type="button" id="increase-quantity" disabled>+</button>
            </div>
            <div id="quantity-info" style="font-size: 0.9rem; color: #666; margin-top: 0.5rem; display: none;">
                Select a size to choose quantity
            </div>
        </div>
        
        <button class="add-to-cart-btn" id="add-to-cart-btn" disabled>Add to Cart</button>
    `;

    // Add promotion icon if item has promotion
    if (item.HasPromotion) {
        const promotionContainer = document.createElement('div');
        promotionContainer.style.cssText = `
            position: absolute;
            top: 40px;
            right: 20px;
            width: 40px;
            height: 40px;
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
            width: 24px;
            height: 24px;
            filter: brightness(0) invert(1);
        `;
        
        promotionContainer.appendChild(promotionIcon);
        
        // Add to the customize container
        const customizeContainer = document.querySelector('.customize-container');
        if (customizeContainer) {
            customizeContainer.style.position = 'relative';
            customizeContainer.appendChild(promotionContainer);
        }
    }

    // Add event listeners for size selection and quantity controls
    setupSizeSelection();
    setupQuantityControls();
    setupAddToCart();
}

// Generate size options HTML
function generateSizeOptions(sizesQuantity) {
    if (!sizesQuantity || Object.keys(sizesQuantity).length === 0) {
        return '<p>No sizes available</p>';
    }

    return Object.entries(sizesQuantity)
        .map(([size, quantity]) => {
            const isAvailable = quantity > 0;
            const disabledClass = isAvailable ? '' : 'disabled';
            return `
                <button class="size-option ${disabledClass}" data-size="${size}" data-quantity="${quantity}">
                    ${size}
                </button>
            `;
        })
        .join('');
}

// Setup size selection functionality
function setupSizeSelection() {
    const sizeOptions = document.querySelectorAll('.size-option');
    const addToCartBtn = document.getElementById('add-to-cart-btn');
    const quantityInput = document.getElementById('quantity');
    const decreaseBtn = document.getElementById('decrease-quantity');
    const increaseBtn = document.getElementById('increase-quantity');
    const quantityInfo = document.getElementById('quantity-info');

    sizeOptions.forEach(option => {
        option.addEventListener('click', () => {
            if (option.classList.contains('disabled')) return;

            // Remove selected class from all options
            sizeOptions.forEach(opt => opt.classList.remove('selected'));
            
            // Add selected class to clicked option
            option.classList.add('selected');
            
            // Store selected size and quantity
            selectedSize = option.dataset.size;
            selectedSizeQuantity = parseInt(option.dataset.quantity);
            
            // Reset quantity to 0 and update controls
            if (quantityInput) {
                quantityInput.value = 0;
                quantityInput.min = 0;
                quantityInput.max = selectedSizeQuantity;
                quantityInput.disabled = false;
            }
            
            // Enable/disable quantity buttons
            if (decreaseBtn) {
                decreaseBtn.disabled = true; // Start at 0, so can't decrease
            }
            if (increaseBtn) {
                increaseBtn.disabled = selectedSizeQuantity === 0;
            }
            
            // Update quantity info
            if (quantityInfo) {
                quantityInfo.textContent = `Available: ${selectedSizeQuantity} items`;
                quantityInfo.style.display = 'block';
            }
            
            // Disable add to cart button (need to select quantity first)
            if (addToCartBtn) {
                addToCartBtn.disabled = true;
            }
        });
    });
}

// Setup quantity controls
function setupQuantityControls() {
    const quantityInput = document.getElementById('quantity');
    const decreaseBtn = document.getElementById('decrease-quantity');
    const increaseBtn = document.getElementById('increase-quantity');
    const addToCartBtn = document.getElementById('add-to-cart-btn');

    if (decreaseBtn) {
        decreaseBtn.addEventListener('click', () => {
            const currentValue = parseInt(quantityInput.value);
            if (currentValue > 0) {
                quantityInput.value = currentValue - 1;
                updateQuantityControls();
            }
        });
    }

    if (increaseBtn) {
        increaseBtn.addEventListener('click', () => {
            const currentValue = parseInt(quantityInput.value);
            if (currentValue < selectedSizeQuantity) {
                quantityInput.value = currentValue + 1;
                updateQuantityControls();
            }
        });
    }

    if (quantityInput) {
        quantityInput.addEventListener('input', () => {
            updateQuantityControls();
        });
    }
}

// Update quantity controls based on current value
function updateQuantityControls() {
    const quantityInput = document.getElementById('quantity');
    const decreaseBtn = document.getElementById('decrease-quantity');
    const increaseBtn = document.getElementById('increase-quantity');
    const addToCartBtn = document.getElementById('add-to-cart-btn');

    if (!quantityInput || !selectedSize) return;

    const currentValue = parseInt(quantityInput.value) || 0;
    
    // Ensure value is within bounds
    if (currentValue < 0) {
        quantityInput.value = 0;
    } else if (currentValue > selectedSizeQuantity) {
        quantityInput.value = selectedSizeQuantity;
    }

    const finalValue = parseInt(quantityInput.value) || 0;
    
    // Update button states
    if (decreaseBtn) {
        decreaseBtn.disabled = finalValue <= 0;
    }
    if (increaseBtn) {
        increaseBtn.disabled = finalValue >= selectedSizeQuantity;
    }
    
    // Enable/disable add to cart button
    if (addToCartBtn) {
        addToCartBtn.disabled = finalValue <= 0;
    }
}

// Display product images
function displayProductImages(item) {
    const mainImage = document.getElementById('main-product-image');
    const thumbnailList = document.getElementById('thumbnail-list');

    if (!mainImage || !thumbnailList) return;

    // Clear existing content
    thumbnailList.innerHTML = '';

    if (item.Images && item.Images.length > 0) {
        // Set main image - use new item-imgs directory
        mainImage.src = `/assets/item-imgs/${item.Images[0]}`;
        mainImage.alt = item.ProductName || 'Product Image';

        // Create thumbnails - use new item-imgs directory
        item.Images.forEach((image, index) => {
            const thumbnail = document.createElement('img');
            thumbnail.className = 'thumbnail-image';
            thumbnail.src = `/assets/item-imgs/${image}`;
            thumbnail.alt = `${item.ProductName || 'Product'} - Image ${index + 1}`;
            
            thumbnail.addEventListener('click', () => {
                mainImage.src = thumbnail.src;
                mainImage.alt = thumbnail.alt;
                
                // Update active thumbnail
                document.querySelectorAll('.thumbnail-image').forEach(thumb => {
                    thumb.classList.remove('active');
                });
                thumbnail.classList.add('active');
            });

            thumbnailList.appendChild(thumbnail);
        });

        // Set first thumbnail as active
        if (thumbnailList.firstChild) {
            thumbnailList.firstChild.classList.add('active');
        }
    } else {
        // No images available
        mainImage.src = '/assets/placeholder.png';
        mainImage.alt = 'No image available';
        
        const noImageMsg = document.createElement('p');
        noImageMsg.textContent = 'No images available';
        noImageMsg.style.textAlign = 'center';
        noImageMsg.style.color = '#666';
        thumbnailList.appendChild(noImageMsg);
    }

    // Handle image load errors
    mainImage.onerror = () => {
        mainImage.src = '/assets/placeholder.png';
        mainImage.alt = 'Image not available';
    };
}

// Add to Cart functionality
function setupAddToCart() {
    const addToCartBtn = document.getElementById('add-to-cart-btn');
    if (!addToCartBtn) return;

    addToCartBtn.addEventListener('click', async () => {
        // Get user email from localStorage (assumes user is logged in and email is stored)
        const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));
        if (!loggedInUser || !loggedInUser.email) {
            if (confirm('You must be logged in to add items to your cart. Would you like to go to the signup page?')) {
                window.location.href = '/customer/access/signup.html';
            }
            return;
        }
        const userEmail = loggedInUser.email;
        if (!currentItem || !selectedSize) {
            alert('Please select a size.');
            return;
        }
        const quantityInput = document.getElementById('quantity');
        const quantity = parseInt(quantityInput.value);
        if (!quantity || quantity <= 0) {
            alert('Please select a valid quantity.');
            return;
        }
        // Prepare item data for cart
        const cartItem = {
            SKU: currentItem.SKU || currentItem.id || currentItem._id || currentItem.sku,
            ProductName: currentItem.ProductName,
            Brand: currentItem.Brand,
            Price: currentItem.Price,
            OriginalPrice: currentItem.OriginalPrice,
            Promotion: currentItem.Promotion,
            HasPromotion: currentItem.HasPromotion,
            size: selectedSize,
            quantity: quantity,
            Image: (currentItem.Images && currentItem.Images[0]) ? currentItem.Images[0] : null
        };
        try {
            const response = await fetch('/api/cart', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userEmail, item: cartItem })
            });
            const result = await response.json();
            if (result.success) {
                alert('Item added to cart!');
            } else {
                alert('Failed to add to cart: ' + (result.error || 'Unknown error'));
            }
        } catch (error) {
            alert('Error adding to cart.');
        }
    });
}

// Initialize the page
async function initializePage() {
    const itemId = getItemIdFromUrl();
    
    if (!itemId) {
        console.error('No item ID provided');
        document.body.innerHTML = '<div style="text-align: center; padding: 2rem;"><h1>Item not found</h1><p>No item ID was provided in the URL.</p></div>';
        return;
    }

    currentItem = await fetchItemData(itemId);
    
    if (!currentItem) {
        console.error('Failed to load item data');
        document.body.innerHTML = '<div style="text-align: center; padding: 2rem;"><h1>Item not found</h1><p>The requested item could not be found.</p></div>';
        return;
    }

    // Display item information and images
    displayItemInfo(currentItem);
    displayProductImages(currentItem);
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', initializePage); 