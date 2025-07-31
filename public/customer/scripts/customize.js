let currentItem = null;
let selectedSize = null;
let selectedSizeQuantity = 0;

function getItemIdFromUrl() {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('id');
}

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

function displayItemInfo(item) {
    const productInfo = document.getElementById('product-info');
    if (!productInfo || !item) return;

    const template = document.getElementById('product-info-template');
    if (!template) {
        console.error('Product info template not found');
        return;
    }

    const productInfoContent = template.content.cloneNode(true);

    const title = productInfoContent.querySelector('.product-title');
    const brand = productInfoContent.querySelector('.product-brand');
    const category = productInfoContent.querySelector('.product-category');
    const description = productInfoContent.querySelector('.product-description');
    const color = productInfoContent.querySelector('.product-color');
    const demographic = productInfoContent.querySelector('.product-demographic');
    const priceContainer = productInfoContent.querySelector('.product-price');

    if (title) title.textContent = item.ProductName || 'Product Name Unavailable';
    if (brand) brand.textContent = item.Brand || 'Brand Unavailable';
    if (category) category.textContent = item.Category || 'Category Unavailable';
    if (description) description.textContent = item.Description || 'No description available';
    if (color) color.textContent = `Color: ${item.Color || 'Color Unavailable'}`;
    if (demographic) demographic.textContent = `For: ${item.Demographic || 'All'}`;

    if (item.HasPromotion && item.OriginalPrice) {
        const promotionTemplate = document.getElementById('price-promotion-template');
        if (promotionTemplate) {
            const promotionPriceContent = promotionTemplate.content.cloneNode(true);
            const originalPrice = promotionPriceContent.querySelector('.price-original');
            const salePrice = promotionPriceContent.querySelector('.price-sale');
            
            if (originalPrice) originalPrice.textContent = `$${item.OriginalPrice.toFixed(2)}`;
            if (salePrice) salePrice.textContent = `$${(item.Price || 0).toFixed(2)}`;
            
            if (priceContainer) {
                priceContainer.innerHTML = '';
                priceContainer.appendChild(promotionPriceContent);
            }
        }
    } else {
        const normalTemplate = document.getElementById('price-normal-template');
        if (normalTemplate) {
            const normalPriceContent = normalTemplate.content.cloneNode(true);
            const priceElement = normalPriceContent.querySelector('.product-price');
            
            if (priceElement) priceElement.textContent = `$${(item.Price || 0).toFixed(2)}`;
            
            if (priceContainer) {
                priceContainer.innerHTML = '';
                priceContainer.appendChild(normalPriceContent);
            }
        }
    }

    const sizeOptionsContainer = productInfoContent.querySelector('#size-options');
    if (sizeOptionsContainer) {
        sizeOptionsContainer.innerHTML = generateSizeOptionsWithTemplates(item.SizesQuantity);
    }

    productInfo.innerHTML = '';
    productInfo.appendChild(productInfoContent);

    if (item.HasPromotion) {
        addPromotionIcon();
    }

    setupSizeSelection();
    setupQuantityControls();
    setupAddToCart();
}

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

function generateSizeOptionsWithTemplates(sizesQuantity) {
    if (!sizesQuantity || Object.keys(sizesQuantity).length === 0) {
        return '<p>No sizes available</p>';
    }

    const sizeOptionsContainer = document.createElement('div');
    sizeOptionsContainer.className = 'size-options';

    Object.entries(sizesQuantity).forEach(([size, quantity]) => {
        const isAvailable = quantity > 0;
        const disabledClass = isAvailable ? '' : 'disabled';
        const sizeOption = document.createElement('button');
        sizeOption.className = `size-option ${disabledClass}`;
        sizeOption.dataset.size = size;
        sizeOption.dataset.quantity = quantity;
        sizeOption.textContent = size;

        sizeOptionsContainer.appendChild(sizeOption);
    });

    return sizeOptionsContainer.innerHTML;
}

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

            sizeOptions.forEach(opt => opt.classList.remove('selected'));
            
            option.classList.add('selected');
            
            selectedSize = option.dataset.size;
            selectedSizeQuantity = parseInt(option.dataset.quantity);
            
            if (quantityInput) {
                quantityInput.value = 0;
                quantityInput.min = 0;
                quantityInput.max = selectedSizeQuantity;
                quantityInput.disabled = false;
            }
            
            if (decreaseBtn) {
                decreaseBtn.disabled = true;
            }
            if (increaseBtn) {
                increaseBtn.disabled = selectedSizeQuantity === 0;
            }
            
            if (quantityInfo) {
                quantityInfo.textContent = `Available: ${selectedSizeQuantity} items`;
                quantityInfo.style.display = 'block';
            }

            if (addToCartBtn) {
                addToCartBtn.disabled = true;
            }
        });
    });
}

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

function updateQuantityControls() {
    const quantityInput = document.getElementById('quantity');
    const decreaseBtn = document.getElementById('decrease-quantity');
    const increaseBtn = document.getElementById('increase-quantity');
    const addToCartBtn = document.getElementById('add-to-cart-btn');

    if (!quantityInput || !selectedSize) return;

    const currentValue = parseInt(quantityInput.value) || 0;
    
    if (currentValue < 0) {
        quantityInput.value = 0;
    } else if (currentValue > selectedSizeQuantity) {
        quantityInput.value = selectedSizeQuantity;
    }

    const finalValue = parseInt(quantityInput.value) || 0;
    
    if (decreaseBtn) {
        decreaseBtn.disabled = finalValue <= 0;
    }
    if (increaseBtn) {
        increaseBtn.disabled = finalValue >= selectedSizeQuantity;
    }
    
    if (addToCartBtn) {
        addToCartBtn.disabled = finalValue <= 0;
    }
}

function displayProductImages(item) {
    const mainImage = document.getElementById('main-product-image');
    const thumbnailList = document.getElementById('thumbnail-list');

    if (!mainImage || !thumbnailList) return;

    thumbnailList.innerHTML = '';

    if (item.Images && item.Images.length > 0) {
        mainImage.src = `/assets/item-imgs/${item.Images[0]}`;
        mainImage.alt = item.ProductName || 'Product Image';

        const thumbnailTemplate = document.getElementById('thumbnail-template');
        if (thumbnailTemplate) {
            item.Images.forEach((image, index) => {
                const thumbnailContent = thumbnailTemplate.content.cloneNode(true);
                const thumbnail = thumbnailContent.querySelector('.thumbnail-image');
                
                if (thumbnail) {
                    thumbnail.src = `/assets/item-imgs/${image}`;
                    thumbnail.alt = `${item.ProductName || 'Product'} - Image ${index + 1}`;
                    
                    thumbnail.addEventListener('click', () => {
                        mainImage.src = thumbnail.src;
                        mainImage.alt = thumbnail.alt;
                        
                        document.querySelectorAll('.thumbnail-image').forEach(thumb => {
                            thumb.classList.remove('active');
                        });
                        thumbnail.classList.add('active');
                    });

                    thumbnailList.appendChild(thumbnailContent);
                }
            });
        }

        if (thumbnailList.firstChild) {
            const firstThumbnail = thumbnailList.querySelector('.thumbnail-image');
            if (firstThumbnail) {
                firstThumbnail.classList.add('active');
            }
        }
    } else {
        const noImagesTemplate = document.getElementById('no-images-template');
        if (noImagesTemplate) {
            const noImagesContent = noImagesTemplate.content.cloneNode(true);
            thumbnailList.appendChild(noImagesContent);
        }
        
        mainImage.src = '/assets/placeholder.png';
        mainImage.alt = 'No image available';
    }

    mainImage.onerror = () => {
        mainImage.src = '/assets/placeholder.png';
        mainImage.alt = 'Image not available';
    };
}

function setupAddToCart() {
    const addToCartBtn = document.getElementById('add-to-cart-btn');
    if (!addToCartBtn) return;

    addToCartBtn.addEventListener('click', async () => {
        const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));
        if (!loggedInUser || !loggedInUser.email) {
                    if (confirm('You must be logged in to add items to your cart. Would you like to go to the signup page?')) {
            window.location.href = '/customer/pages/access/signup.html';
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

function addPromotionIcon() {
    const customizeContainer = document.querySelector('.customize-container');
    if (!customizeContainer) return;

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
    
    customizeContainer.style.position = 'relative';
    customizeContainer.appendChild(promotionContainer);
}

async function initializePage() {
    const itemId = getItemIdFromUrl();
    
    if (!itemId) {
        console.error('No item ID provided');
        const noItemIdTemplate = document.getElementById('no-item-id-template');
        if (noItemIdTemplate) {
            document.body.innerHTML = '';
            document.body.appendChild(noItemIdTemplate.content.cloneNode(true));
        } else {
            document.body.innerHTML = '<div style="text-align: center; padding: 2rem;"><h1>Item not found</h1><p>No item ID was provided in the URL.</p></div>';
        }
        return;
    }

    currentItem = await fetchItemData(itemId);
    
    if (!currentItem) {
        console.error('Failed to load item data');
        const itemNotFoundTemplate = document.getElementById('item-not-found-template');
        if (itemNotFoundTemplate) {
            document.body.innerHTML = '';
            document.body.appendChild(itemNotFoundTemplate.content.cloneNode(true));
        } else {
            document.body.innerHTML = '<div style="text-align: center; padding: 2rem;"><h1>Item not found</h1><p>The requested item could not be found.</p></div>';
        }
        return;
    }
                
    displayItemInfo(currentItem);
    displayProductImages(currentItem);
}

document.addEventListener('DOMContentLoaded', initializePage); 