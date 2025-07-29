// cart.js - Cart page functionality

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

// Display cart items in table
function displayCartItems() {
    const tbody = document.getElementById('cart-tbody');
    if (!tbody) return;

    tbody.innerHTML = '';

    if (cartItems.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; padding: 2rem; color: #666;">
                    Your cart is empty. <a href="/customer/catalog/browse.html">Continue shopping</a>
                </td>
            </tr>
        `;
        updateCartSummary();
        return;
    }

    cartItems.forEach(item => {
        const row = document.createElement('tr');
        
        // Handle pricing display with promotions
        let priceDisplay = `$${(item.Price || 0).toFixed(2)}`;
        if (item.OriginalPrice && item.OriginalPrice !== item.Price) {
            priceDisplay = `
                <span style="text-decoration: line-through; color: #666; margin-right: 8px;">$${item.OriginalPrice.toFixed(2)}</span>
                <span style="color: #e44; font-weight: bold;">$${(item.Price || 0).toFixed(2)}</span>
            `;
        }
        
        row.innerHTML = `
            <td>${item.ProductName || 'Unknown Product'}</td>
            <td>${item.Brand || 'Unknown Brand'}</td>
            <td>${item.Category || 'Unknown Category'}</td>
            <td>${priceDisplay}</td>
            <td>${item.Color || 'Unknown Color'}</td>
            <td>${item.size || 'Unknown Size'}</td>
            <td>${item.quantity || 1}</td>
            <td>
                <div class="item-actions">
                    <button class="delete-button text-button" onclick="removeFromCart('${item.SKU}', '${item.size}')">Remove</button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });

    updateCartSummary();
}

// Update cart summary with totals
function updateCartSummary() {
    const subtotalElement = document.getElementById('subtotal');
    const taxElement = document.getElementById('tax');
    const shippingElement = document.getElementById('shipping');
    const finalTotalElement = document.getElementById('final-total');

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

// Remove item from cart
async function removeFromCart(SKU, size) {
    try {
        const response = await fetch(`/api/cart/${userEmail}/${encodeURIComponent(SKU)}/${encodeURIComponent(size)}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            throw new Error('Failed to remove item');
        }

        const result = await response.json();
        if (result.success) {
            // Refresh cart display
            await loadCart();
            alert('Item removed from cart');
        } else {
            throw new Error(result.error || 'Failed to remove item');
        }
    } catch (error) {
        console.error('Error removing item:', error);
        alert('Error removing item from cart');
    }
}

// Setup checkout button
function setupCheckoutButton() {
    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if (cartItems.length === 0) {
                alert('Your cart is empty');
                return;
            }
            // Redirect to checkout page
            window.location.href = '/customer/account/checkout.html';
        });
    }
}

// Load cart data and display
async function loadCart() {
    cartItems = await fetchCartItems();
    displayCartItems();
}

// Initialize cart page
async function initializeCartPage() {
    userEmail = getUserEmail();
    
    if (!userEmail) {
        // Redirect to login if not logged in
        window.location.href = '/customer/access/login.html';
        return;
    }

    await loadCart();
    setupCheckoutButton();
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', initializeCartPage); 