// checkout.js - Checkout page functionality

let cartItems = [];
let userEmail = null;

// Get user email from localStorage
function getUserEmail() {
    const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));
    return loggedInUser ? loggedInUser.email : null;
}

// Fetch cart items from API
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

// Format address for display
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

// Format card number for display (show only last 4 digits)
function formatCardNumber(cardNumber) {
    if (!cardNumber || cardNumber.length < 4) {
        return 'No card on file';
    }
    const lastFour = cardNumber.slice(-4);
    const maskedLength = cardNumber.length - 4;
    const masked = '*'.repeat(maskedLength);
    return masked + lastFour;
}

// Display order items
function displayOrderItems() {
    const orderItemsContainer = document.getElementById('order-items');
    if (!orderItemsContainer) return;

    if (cartItems.length === 0) {
        orderItemsContainer.innerHTML = `
            <div class="section-container">
                <div class="section">
                    <p style="text-align: center; color: #666; padding: 2rem;">
                        No items in cart. <a href="/customer/account/cart.html">Return to cart</a>
                    </p>
                </div>
            </div>
        `;
        return;
    }

    // Create table structure using checkout.css classes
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
        
        // Handle pricing display with promotions
        let priceDisplay = `$${singlePrice.toFixed(2)}`;
        if (item.OriginalPrice && item.OriginalPrice !== item.Price) {
            priceDisplay = `
                <div style="display: flex; flex-direction: column;">
                    <span style="text-decoration: line-through; color: #666;">$${originalPrice.toFixed(2)}</span>
                    <span style="color: #e44; font-weight: bold;">$${singlePrice.toFixed(2)}</span>
                </div>
            `;
        }
        
        // Handle total price display with promotions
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

// Update checkout totals
function updateCheckoutTotals() {
    const subtotalElement = document.getElementById('checkout-subtotal');
    const taxElement = document.getElementById('checkout-tax');
    const shippingElement = document.getElementById('checkout-shipping');
    const finalTotalElement = document.getElementById('checkout-final-total');

    if (!subtotalElement || !taxElement || !shippingElement || !finalTotalElement) return;

    // Calculate subtotal using promotion prices (current prices)
    const subtotal = cartItems.reduce((total, item) => {
        const price = parseFloat(item.Price) || 0;
        const quantity = parseInt(item.quantity) || 1;
        return total + (price * quantity);
    }, 0);

    // Calculate tax using original prices (before promotions)
    const taxBase = cartItems.reduce((total, item) => {
        const originalPrice = parseFloat(item.OriginalPrice) || parseFloat(item.Price) || 0;
        const quantity = parseInt(item.quantity) || 1;
        return total + (originalPrice * quantity);
    }, 0);
    
    const tax = taxBase * 0.0725;
    
    // Shipping cost
    const shipping = subtotal > 0 ? 5.00 : 0.00;
    
    // Final total (subtotal + tax + shipping)
    const finalTotal = subtotal + tax + shipping;

    // Update display
    subtotalElement.textContent = `$${subtotal.toFixed(2)}`;
    taxElement.textContent = `$${tax.toFixed(2)}`;
    shippingElement.textContent = `$${shipping.toFixed(2)}`;
    finalTotalElement.innerHTML = `<strong>$${finalTotal.toFixed(2)}</strong>`;
}

// Load user information and display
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
            // Display shipping address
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

            // Display billing address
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

            // Display card number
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
    // Enable/disable submit button
    const submitBtn = document.getElementById('place-order-btn');
    if (submitBtn) {
        if (hasShipping && hasBilling && hasCard) {
            submitBtn.disabled = false;
        } else {
            submitBtn.disabled = true;
        }
    }
}

// Setup place order button
function setupPlaceOrderButton() {
    const placeOrderBtn = document.getElementById('place-order-btn');
    if (placeOrderBtn) {
        placeOrderBtn.addEventListener('click', async (e) => {
            e.preventDefault();
            
            if (cartItems.length === 0) {
                alert('Your cart is empty');
                return;
            }

            // Gather payment info from form fields (if present) or user info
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

            // Fallback to user info if not present in form
            const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));
            if (loggedInUser && loggedInUser.paymentInfo) {
                if (!cardNumber) cardNumber = loggedInUser.paymentInfo.cardNumber || '';
                if (!nameOnCard) nameOnCard = loggedInUser.paymentInfo.nameOnCard || '';
            }

            // Basic validation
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
                    // Optionally redirect to orders page or clear cart display
                    window.location.href = '/customer/account/orders.html';
                } else {
                    alert('Checkout failed: ' + (result.error || 'Unknown error'));
                }
            } catch (error) {
                alert('Error during checkout: ' + error.message);
            }
        });
    }
}

// Apply form styling to existing elements
function applyFormStyling() {
    // Style the order summary section
    const orderSummary = document.getElementById('checkout-form');
    if (orderSummary) {
        orderSummary.classList.add('section');
    }

    // Style the purchase info section
    const purchaseInfo = document.getElementById('PurchaseInfo');
    if (purchaseInfo) {
        purchaseInfo.classList.add('section');
    }

    // Style the place order section
    const placeOrderSection = document.querySelector('.section-container:last-child');
    if (placeOrderSection) {
        placeOrderSection.classList.add('section');
    }

    // Style the order totals
    const orderTotals = document.querySelector('.order-totals');
    if (orderTotals) {
        orderTotals.style.display = 'flex';
        orderTotals.style.flexDirection = 'column';
        orderTotals.style.gap = '0.5rem';
        orderTotals.style.marginTop = '1rem';
    }

    // Style total rows
    const totalRows = document.querySelectorAll('.total-row');
    totalRows.forEach(row => {
        row.style.display = 'flex';
        row.style.justifyContent = 'space-between';
        row.style.alignItems = 'center';
        row.style.padding = '0.5rem 0';
    });

    // Style the final total row
    const finalTotalRow = document.querySelector('.final-total');
    if (finalTotalRow) {
        finalTotalRow.style.borderTop = '2px solid rgb(17, 28, 40)';
        finalTotalRow.style.paddingTop = '1rem';
        finalTotalRow.style.marginTop = '0.5rem';
    }
}

// Initialize checkout page
async function initializeCheckoutPage() {
    userEmail = getUserEmail();
    
    if (!userEmail) {
        // Redirect to login if not logged in
        window.location.href = '/customer/access/login.html';
        return;
    }

    // Apply form styling
    applyFormStyling();

    // Load cart items and display
    cartItems = await fetchCartItems();
    displayOrderItems();
    updateCheckoutTotals();

    // Load user information
    await loadUserInfo();

    // Setup place order button
    setupPlaceOrderButton();
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', initializeCheckoutPage); 