
let cartItems = [];
let userEmail = null;

function getUserEmail() {
    const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));
    return loggedInUser ? loggedInUser.email : null;
}

async function fetchCartItems() {
    try {
        const response = await fetch(`/api/cart/${userEmail}`);
        if (!response.ok) {
            throw new Error('Failed to fetch cart');
        }
        const result = await response.json();
        if (result.success) {
            cartItems = result.cart || [];
            return cartItems;
        } else {
            throw new Error(result.error || 'Failed to fetch cart');
        }
    } catch (error) {
        console.error('Error fetching cart:', error);
        return [];
    }
}

function formatAddress(address) {
    if (!address || !address.street) {
        return 'No address provided';
    }
    const parts = [
        address.street,
        address.city,
        address.state,
        address.zip
    ].filter(part => part && part.trim());
    
    return parts.join(', ');
}

function formatCardNumber(cardNumber) {
    if (!cardNumber || cardNumber.length < 4) {
        return 'No card on file';
    }
    const lastFour = cardNumber.slice(-4);
    const maskedLength = cardNumber.length - 4;
    const masked = '*'.repeat(maskedLength);
    return masked + lastFour;
}

function displayOrderItems() {
    const orderItemsContainer = document.getElementById('order-items');
    if (!orderItemsContainer) return;

    if (cartItems.length === 0) {
        orderItemsContainer.innerHTML = `
            <div class="section-container">
                <div class="section">
                    <p style="text-align: center; color: #666; padding: 2rem;">
                        No items in cart. <a href="/customer/pages/account/cart.html">Return to cart</a>
                    </p>
                </div>
            </div>
        `;
        return;
    }

    let tableHTML = `
        <div class="checkout-table-wrapper">
            <table class="checkout-table">
                <thead>
                    <tr>
                        <th>Product Name</th>
                        <th>Price</th>
                        <th>Quantity</th>
                        <th>Total</th>
                    </tr>
                </thead>
                <tbody>
    `;

    cartItems.forEach(item => {
        const singlePrice = parseFloat(item.Price) || 0;
        const originalPrice = parseFloat(item.OriginalPrice) || singlePrice;
        const quantity = parseInt(item.quantity) || 1;
        const totalPrice = singlePrice * quantity;
        const originalTotalPrice = originalPrice * quantity;
        
        let priceDisplay = `$${singlePrice.toFixed(2)}`;
        if (item.OriginalPrice && item.OriginalPrice !== item.Price) {
            priceDisplay = `
                <div style="display: flex; flex-direction: column;">
                    <span style="text-decoration: line-through; color: #666;">$${originalPrice.toFixed(2)}</span>
                    <span style="color: #e44; font-weight: bold;">$${singlePrice.toFixed(2)}</span>
                </div>
            `;
        }
        
        let totalPriceDisplay = `$${totalPrice.toFixed(2)}`;
        if (item.OriginalPrice && item.OriginalPrice !== item.Price) {
            totalPriceDisplay = `
                <div style="display: flex; flex-direction: column;">
                    <span style="text-decoration: line-through; color: #666;">$${originalTotalPrice.toFixed(2)}</span>
                    <span style="color: #e44; font-weight: bold;">$${totalPrice.toFixed(2)}</span>
                </div>
            `;
        }
        
        tableHTML += `
            <tr>
                <td>
                    <div class="product-info">
                        <img src="/assets/item-imgs/${item.Image || 'placeholder.png'}" alt="${item.ProductName}" class="product-image">
                        <span class="product-name">${item.ProductName || 'Unknown Product'}</span>
                    </div>
                </td>
                <td>${priceDisplay}</td>
                <td>${quantity}</td>
                <td>${totalPriceDisplay}</td>
            </tr>
        `;
    });

    tableHTML += `
                </tbody>
            </table>
        </div>
    `;

    orderItemsContainer.innerHTML = tableHTML;
}

function updateCheckoutTotals() {
    const subtotalElement = document.getElementById('checkout-subtotal');
    const taxElement = document.getElementById('checkout-tax');
    const shippingElement = document.getElementById('checkout-shipping');
    const finalTotalElement = document.getElementById('checkout-final-total');

    if (!subtotalElement || !taxElement || !shippingElement || !finalTotalElement) return;

    const subtotal = cartItems.reduce((total, item) => {
        const price = parseFloat(item.Price) || 0;
        const quantity = parseInt(item.quantity) || 1;
        return total + (price * quantity);
    }, 0);

    const taxBase = cartItems.reduce((total, item) => {
        const originalPrice = parseFloat(item.OriginalPrice) || parseFloat(item.Price) || 0;
        const quantity = parseInt(item.quantity) || 1;
        return total + (originalPrice * quantity);
    }, 0);
    
    const tax = taxBase * 0.0725;
    
    const shipping = subtotal > 0 ? 5.00 : 0.00;
    
    const finalTotal = subtotal + tax + shipping;

    subtotalElement.textContent = `$${subtotal.toFixed(2)}`;
    taxElement.textContent = `$${tax.toFixed(2)}`;
    shippingElement.textContent = `$${shipping.toFixed(2)}`;
    finalTotalElement.innerHTML = `<strong>$${finalTotal.toFixed(2)}</strong>`;
}

async function loadUserInfo() {
    let hasShipping = false;
    let hasBilling = false;
    let hasCard = false;
    try {
        const response = await fetch(`/api/accounts`);
        if (!response.ok) {
            throw new Error('Failed to fetch user info');
        }
        const accounts = await response.json();
        const user = accounts.find(acc => acc.email === userEmail);
        
        if (user) {
            const shippingAddressDisplay = document.getElementById('shipping-address-display');
            if (shippingAddressDisplay) {
                const formatted = formatAddress(user.shippingAddress);
                if (shippingAddressDisplay.tagName === 'INPUT') {
                    shippingAddressDisplay.value = formatted;
                } else {
                    shippingAddressDisplay.textContent = formatted;
                }
            }
            hasShipping = !!(user.shippingAddress && user.shippingAddress.street && user.shippingAddress.city && user.shippingAddress.state && user.shippingAddress.zip && user.shippingAddress.country);

            const billingAddressDisplay = document.getElementById('billing-address-display');
            if (billingAddressDisplay) {
                const formatted = formatAddress(user.billingAddress);
                if (billingAddressDisplay.tagName === 'INPUT') {
                    billingAddressDisplay.value = formatted;
                } else {
                    billingAddressDisplay.textContent = formatted;
                }
            }
            hasBilling = !!(user.billingAddress && user.billingAddress.street && user.billingAddress.city && user.billingAddress.state && user.billingAddress.zip && user.billingAddress.country);

            const cardNumberDisplay = document.getElementById('card-number-display');
            if (cardNumberDisplay) {
                const formatted = formatCardNumber(user.paymentInfo?.cardNumber || '');
                if (cardNumberDisplay.tagName === 'INPUT') {
                    cardNumberDisplay.value = formatted;
                } else {
                    cardNumberDisplay.textContent = formatted;
                }
            }
            hasCard = !!(user.paymentInfo && user.paymentInfo.cardNumber && user.paymentInfo.cardNumber.length >= 4);
        }
    } catch (error) {
        console.error('Error loading user info:', error);
    }
    const submitBtn = document.getElementById('place-order-btn');
    if (submitBtn) {
        if (hasShipping && hasBilling && hasCard) {
            submitBtn.disabled = false;
        } else {
            submitBtn.disabled = true;
        }
    }
}

function setupPlaceOrderButton() {
    const placeOrderBtn = document.getElementById('place-order-btn');
    if (placeOrderBtn) {
        placeOrderBtn.addEventListener('click', async (e) => {
            e.preventDefault();
            
            if (cartItems.length === 0) {
                alert('Your cart is empty');
                return;
            }

            let cardNumber = '', expiry = '', cvv = '', nameOnCard = '';
            if (document.getElementById('cardNumber')) {
                cardNumber = document.getElementById('cardNumber').value.trim();
            }
            if (document.getElementById('expiry')) {
                expiry = document.getElementById('expiry').value.trim();
            }
            if (document.getElementById('cvv')) {
                cvv = document.getElementById('cvv').value.trim();
            }
            if (document.getElementById('nameOnCard')) {
                nameOnCard = document.getElementById('nameOnCard').value.trim();
            }

            const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));
            if (loggedInUser && loggedInUser.paymentInfo) {
                if (!cardNumber) cardNumber = loggedInUser.paymentInfo.cardNumber || '';
                if (!nameOnCard) nameOnCard = loggedInUser.paymentInfo.nameOnCard || '';
            }

            if (!cardNumber || !nameOnCard) {
                alert('Missing payment information.');
                return;
            }

            const userEmail = loggedInUser ? loggedInUser.email : null;
            if (!userEmail) {
                alert('User not logged in.');
                return;
            }

            const paymentInfo = { cardNumber, expiry, cvv, nameOnCard };

            try {
                const response = await fetch('/api/checkout', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ userEmail, paymentInfo })
                });
                const result = await response.json();
                if (result.success) {
                    alert('Order placed successfully!');
                    window.location.href = '/customer/pages/account/orders.html';
                } else {
                    alert('Checkout failed: ' + (result.error || 'Unknown error'));
                }
            } catch (error) {
                alert('Error during checkout: ' + error.message);
            }
        });
    }
}

function applyFormStyling() {
    const orderSummary = document.getElementById('checkout-form');
    if (orderSummary) {
        orderSummary.classList.add('section');
    }
    const purchaseInfo = document.getElementById('PurchaseInfo');
    if (purchaseInfo) {
        purchaseInfo.classList.add('section');
    }
    const placeOrderSection = document.querySelector('.section-container:last-child');
    if (placeOrderSection) {
        placeOrderSection.classList.add('section');
    }
    const orderTotals = document.querySelector('.order-totals');
    if (orderTotals) {
        orderTotals.style.display = 'flex';
        orderTotals.style.flexDirection = 'column';
        orderTotals.style.gap = '0.5rem';
        orderTotals.style.marginTop = '1rem';
    }
    const totalRows = document.querySelectorAll('.total-row');
    totalRows.forEach(row => {
        row.style.display = 'flex';
        row.style.justifyContent = 'space-between';
        row.style.alignItems = 'center';
        row.style.padding = '0.5rem 0';
    });
    const finalTotalRow = document.querySelector('.final-total');
    if (finalTotalRow) {
        finalTotalRow.style.borderTop = '2px solid rgb(17, 28, 40)';
        finalTotalRow.style.paddingTop = '1rem';
        finalTotalRow.style.marginTop = '0.5rem';
    }
}

async function initializeCheckoutPage() {
    userEmail = getUserEmail();
    
    if (!userEmail) {
                        window.location.href = '/customer/pages/access/login.html';
        return;
    }

    applyFormStyling();

    cartItems = await fetchCartItems();
    displayOrderItems();
    updateCheckoutTotals();
                        
    await loadUserInfo();

    setupPlaceOrderButton();
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', initializeCheckoutPage); 