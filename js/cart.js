// ShoppingCart.js
// ShoppingCart class encapsulating all cart management logic

class ShoppingCart {
    /**
     * Check if there's a logged in user from localStorage.
     * @returns {object|null}
     */
    static getLoggedInUser() {
        const user = localStorage.getItem('loggedInUser');
        return user ? JSON.parse(user) : null;
    }

    /**
     * Load cart items for the logged in user.
     * @returns {Promise<Array>}
     */
    static async loadUserCart() {
        const user = ShoppingCart.getLoggedInUser();
        if (!user) {
            window.location.href = '/access/login.html';
            return [];
        }
        try {
            const response = await fetch('/data/accounts/accounts.json');
            const accounts = await response.json();
            const userAccount = accounts.find(account => account.email === user.email);
            if (!userAccount || !userAccount.cart) {
                return [];
            }
            return userAccount.cart;
        } catch (error) {
            console.error('Error loading cart:', error);
            return [];
        }
    }

    /**
     * Remove an item from the user's cart.
     * @param {number} itemIndex
     */
    static async removeFromCart(itemIndex) {
        const user = ShoppingCart.getLoggedInUser();
        if (!user) {
            window.location.href = '/access/login.html';
            return;
        }
        try {
            const response = await fetch('/data/accounts/accounts.json');
            const accounts = await response.json();
            const userIndex = accounts.findIndex(account => account.email === user.email);
            if (userIndex === -1) {
                throw new Error('User not found');
            }
            accounts[userIndex].cart.splice(itemIndex, 1);
            const updateResponse = await fetch('/data/accounts/accounts.json', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(accounts, null, 2)
            });
            if (updateResponse.ok) {
                ShoppingCart.displayCart();
            } else {
                throw new Error('Failed to update cart');
            }
        } catch (error) {
            console.error('Error removing from cart:', error);
            alert('Failed to remove item from cart. Please try again.');
        }
    }

    /**
     * Format color information for display in cart.
     * @param {string|Array} color
     * @returns {string}
     */
    static formatColorDisplay(color) {
        if (Array.isArray(color)) {
            return `<span style="display:inline-block;width:1.2em;height:1.2em;background:rgb(${color.join(',')});border-radius:50%;vertical-align:middle;margin-right:0.5em;"></span>rgb(${color.join(',')})`;
        } else if (typeof color === 'string') {
            return color;
        }
        return '';
    }

    /**
     * Create a table row for a cart item.
     * @param {object} item
     * @param {number} index
     * @returns {HTMLTableRowElement}
     */
    static createCartRow(item, index) {
        const row = document.createElement('tr');
        const colorDisplay = ShoppingCart.formatColorDisplay(item.color);
        row.innerHTML = `
            <td>${item.productName || ''}</td>
            <td>${item.brand || ''}</td>
            <td>${item.category || ''}</td>
            <td>$${Number(item.price).toFixed(2)}</td>
            <td>${colorDisplay}</td>
            <td>${item.size || ''}</td>
            <td>
                <button class="text-button" data-remove-index="${index}">Remove</button>
            </td>
        `;
        return row;
    }

    /**
     * Calculate and display cart totals.
     * @param {number} subtotal
     */
    static updateCartSummary(subtotal) {
        const taxRate = 0.0725;
        const shipping = 5.00;
        const tax = subtotal * taxRate;
        const finalTotal = subtotal + tax + shipping;
        document.getElementById('subtotal').textContent = `$${subtotal.toFixed(2)}`;
        document.getElementById('tax').textContent = `$${tax.toFixed(2)}`;
        document.getElementById('shipping').textContent = `$${shipping.toFixed(2)}`;
        document.getElementById('final-total').innerHTML = `<strong>$${finalTotal.toFixed(2)}</strong>`;
    }

    /**
     * Display cart items in the table.
     */
    static async displayCart() {
        const cartItems = await ShoppingCart.loadUserCart();
        const tbody = document.getElementById('cart-tbody');
        if (cartItems.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">Your cart is empty</td></tr>';
            ShoppingCart.updateCartSummary(0);
            return;
        }
        tbody.innerHTML = '';
        let subtotal = 0;
        cartItems.forEach((item, index) => {
            subtotal += Number(item.price) || 0;
            tbody.appendChild(ShoppingCart.createCartRow(item, index));
        });
        ShoppingCart.updateCartSummary(subtotal);
        // Attach remove event listeners
        tbody.querySelectorAll('button[data-remove-index]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const idx = parseInt(btn.getAttribute('data-remove-index'));
                ShoppingCart.removeFromCart(idx);
            });
        });
    }

    /**
     * Remove all items from the user's cart.
     */
    static async clearCart() {
        const user = ShoppingCart.getLoggedInUser();
        if (!user) {
            window.location.href = '/access/login.html';
            return;
        }
        if (!confirm('Are you sure you want to remove all items from your cart?')) {
            return;
        }
        try {
            const response = await fetch('/data/accounts/accounts.json');
            const accounts = await response.json();
            const userIndex = accounts.findIndex(account => account.email === user.email);
            if (userIndex === -1) {
                throw new Error('User not found');
            }
            accounts[userIndex].cart = [];
            const updateResponse = await fetch('/data/accounts/accounts.json', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(accounts, null, 2)
            });
            if (updateResponse.ok) {
                ShoppingCart.displayCart();
                alert('All items removed from cart');
            } else {
                throw new Error('Failed to update cart');
            }
        } catch (error) {
            console.error('Error clearing cart:', error);
            alert('Failed to clear cart. Please try again.');
        }
    }

    /**
     * Handle click event on clear cart link.
     * @param {Event} event
     */
    static handleClearCartClick(event) {
        event.preventDefault();
        ShoppingCart.clearCart();
    }

    /**
     * Handle click event on checkout button.
     * @param {Event} event
     */
    static handleCheckoutClick(event) {
        window.location.href = 'checkout.html';
    }

    /**
     * Add event listeners for cart interactions.
     */
    static setupCartEventListeners() {
        const clearLink = document.querySelector('a[href="Clear"]');
        if (clearLink) {
            clearLink.addEventListener('click', ShoppingCart.handleClearCartClick);
        }
        const checkoutBtn = document.getElementById('checkout-btn');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', ShoppingCart.handleCheckoutClick);
        }
    }

    /**
     * Initialize the cart page.
     */
    static init() {
        ShoppingCart.displayCart();
        ShoppingCart.setupCartEventListeners();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    ShoppingCart.init();
});
