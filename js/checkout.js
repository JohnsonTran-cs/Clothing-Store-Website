// CHECK IF USER IS LOGGED IN
// Description:   Check if there's a logged in user from localStorage
// Inputs:        None
// Outputs:       user object or null
function getLoggedInUser() {
    const user = localStorage.getItem('loggedInUser');
    return user ? JSON.parse(user) : null;
}

// LOAD USER'S CART
// Description:   Load cart items for the logged in user
// Inputs:        None
// Outputs:       Promise with cart items array
async function loadUserCart() {
    const user = getLoggedInUser();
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

// FORMAT ADDRESS
// Description:   Combine address fields into a single line
// Inputs:        address object
// Outputs:       formatted address string
function formatAddress(address) {
    if (!address) return '';
    
    const parts = [
        address.street,
        address.city,
        address.state,
        address.zip,
        address.country
    ].filter(part => part && part.trim());
    
    return parts.join(', ');
}

// MASK CARD NUMBER
// Description:   Mask card number with asterisks except last 4 digits
// Inputs:        cardNumber (string)
// Outputs:       masked card number string
function maskCardNumber(cardNumber) {
    if (!cardNumber || cardNumber.length < 4) return cardNumber;
    
    const maskedLength = cardNumber.length - 4;
    const maskedPart = '*'.repeat(maskedLength);
    const lastFour = cardNumber.slice(-4);
    
    // Add spaces every 4 characters for readability
    let formatted = maskedPart + lastFour;
    formatted = formatted.replace(/(.{4})/g, '$1 ').trim();
    
    return formatted;
}

// DISPLAY ORDER SUMMARY
// Description:   Display cart items and totals in order summary
// Inputs:        None
// Outputs:       None
async function displayOrderSummary() {
    const cartItems = await loadUserCart();
    const orderItemsDiv = document.getElementById('order-items');
    
    if (cartItems.length === 0) {
        orderItemsDiv.innerHTML = '<p>No items in cart</p>';
        updateCheckoutTotals(0);
        return;
    }

    orderItemsDiv.innerHTML = '';
    let subtotal = 0;
    
    cartItems.forEach(item => {
        subtotal += Number(item.price) || 0;
        
        // Format color display
        let colorDisplay = '';
        if (Array.isArray(item.color)) {
            colorDisplay = `rgb(${item.color.join(',')})`;
        } else if (typeof item.color === 'string') {
            colorDisplay = item.color;
        }

        const itemDiv = document.createElement('div');
        itemDiv.className = 'order-item';
        itemDiv.innerHTML = `
            <div class="order-item-details">
                <div class="order-item-name">${item.productName || ''}</div>
                <div class="order-item-details-small">
                    ${item.brand || ''} • ${item.category || ''} • ${item.size || ''} • ${colorDisplay}
                </div>
            </div>
            <div class="order-item-price">$${Number(item.price).toFixed(2)}</div>
        `;
        orderItemsDiv.appendChild(itemDiv);
    });

    updateCheckoutTotals(subtotal);
}

// UPDATE CHECKOUT TOTALS
// Description:   Calculate and display checkout totals
// Inputs:        subtotal (number)
// Outputs:       None
function updateCheckoutTotals(subtotal) {
    const taxRate = 0.0725; // 7.25%
    const shipping = 5.00;
    
    const tax = subtotal * taxRate;
    const finalTotal = subtotal + tax + shipping;
    
    document.getElementById('checkout-subtotal').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('checkout-tax').textContent = `$${tax.toFixed(2)}`;
    document.getElementById('checkout-shipping').textContent = `$${shipping.toFixed(2)}`;
    document.getElementById('checkout-final-total').innerHTML = `<strong>$${finalTotal.toFixed(2)}</strong>`;
}

// LOAD USER ADDRESSES
// Description:   Load and display user's saved addresses
// Inputs:        None
// Outputs:       None
async function loadUserAddresses() {
    const user = getLoggedInUser();
    if (!user) return;

    try {
        const response = await fetch('/data/accounts/accounts.json');
        const accounts = await response.json();
        
        const userAccount = accounts.find(account => account.email === user.email);
        if (!userAccount) return;

        // Display shipping address
        const shippingAddress = formatAddress(userAccount.shippingAddress);
        const shippingField = document.getElementById('shipping-address-display');
        if (shippingField) {
            if (shippingAddress) {
                shippingField.textContent = shippingAddress;
            } else {
                shippingField.textContent = 'No shipping address saved';
            }
        }

        // Display billing address
        const billingAddress = formatAddress(userAccount.billingAddress);
        const billingField = document.getElementById('billing-address-display');
        if (billingField) {
            if (billingAddress) {
                billingField.textContent = billingAddress;
            } else {
                billingField.textContent = 'No billing address saved';
            }
        }

        // Display masked card number
        const cardField = document.getElementById('card-number-display');
        if (cardField) {
            if (userAccount.paymentInfo && userAccount.paymentInfo.cardNumber) {
                const maskedCard = maskCardNumber(userAccount.paymentInfo.cardNumber);
                cardField.textContent = maskedCard;
            } else {
                cardField.textContent = 'No card information saved';
            }
        }
    } catch (error) {
        console.error('Error loading user addresses:', error);
    }
}

// GENERATE ORDER ID
// Description:   Generate the next available order ID in format ORD-00000-00000-00000
// Inputs:        None
// Outputs:       Promise with next order ID string
async function generateOrderId() {
    try {
        const response = await fetch('/data/orders/orders.json');
        const orders = await response.json();
        
        if (!Array.isArray(orders) || orders.length === 0) {
            return 'ORD-00000-00000-00001';
        }
        
        // Find the highest order number
        let maxOrderNumber = 0;
        orders.forEach(order => {
            const orderNumber = parseInt(order.OrderID.split('-')[3]);
            if (orderNumber > maxOrderNumber) {
                maxOrderNumber = orderNumber;
            }
        });
        
        const nextOrderNumber = maxOrderNumber + 1;
        return `ORD-00000-00000-${nextOrderNumber.toString().padStart(5, '0')}`;
    } catch (error) {
        console.error('Error generating order ID:', error);
        return 'ORD-00000-00000-00001';
    }
}

// GET ITEM DETAILS
// Description:   Get complete item details from items.json
// Inputs:        productId (string)
// Outputs:       Promise with item object or null
async function getItemDetails(productId) {
    try {
        const response = await fetch('/data/items/items.json');
        const items = await response.json();
        
        return items.find(item => item.ProductID === productId) || null;
    } catch (error) {
        console.error('Error getting item details:', error);
        return null;
    }
}

// UPDATE ITEM QUANTITY
// Description:   Decrement item quantity for specific size
// Inputs:        productId (string), size (string)
// Outputs:       Promise with success boolean
async function updateItemQuantity(productId, size) {
    try {
        const response = await fetch('/data/items/items.json');
        const items = await response.json();
        
        const itemIndex = items.findIndex(item => item.ProductID === productId);
        if (itemIndex === -1) return false;
        
        const item = items[itemIndex];
        if (!item.SizesQuantity || !item.SizesQuantity[size] || item.SizesQuantity[size] <= 0) {
            return false;
        }
        
        // Decrement quantity
        item.SizesQuantity[size]--;
        
        // Save updated item using server endpoint
        const saveResponse = await fetch(`/api/items/${productId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(item)
        });
        
        return saveResponse.ok;
    } catch (error) {
        console.error('Error updating item quantity:', error);
        return false;
    }
}

// CREATE ORDER
// Description:   Create and save new order to orders.json
// Inputs:        orderData (object)
// Outputs:       Promise with success boolean
async function createOrder(orderData) {
    try {
        // Create order using server endpoint
        const response = await fetch('/api/orders', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(orderData)
        });
        
        return response.ok;
    } catch (error) {
        console.error('Error creating order:', error);
        return false;
    }
}

// CLEAR USER CART
// Description:   Clear the user's cart after successful order
// Inputs:        None
// Outputs:       Promise with success boolean
async function clearUserCart() {
    const user = getLoggedInUser();
    if (!user) return false;

    try {
        const response = await fetch('/data/accounts/accounts.json');
        const accounts = await response.json();
        
        const userIndex = accounts.findIndex(account => account.email === user.email);
        if (userIndex === -1) return false;
        
        // Clear cart
        accounts[userIndex].cart = [];
        
        // Save updated account using server endpoint
        const saveResponse = await fetch('/api/update-account', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(accounts[userIndex])
        });
        
        return saveResponse.ok;
    } catch (error) {
        console.error('Error clearing user cart:', error);
        return false;
    }
}

// PROCESS ORDER
// Description:   Process the complete order submission
// Inputs:        None
// Outputs:       Promise with success boolean
async function processOrder() {
    const user = getLoggedInUser();
    if (!user) {
        alert('Please log in to place an order.');
        return false;
    }

    const cartItems = await loadUserCart();
    if (cartItems.length === 0) {
        alert('Your cart is empty.');
        return false;
    }

    try {
        // Get user account details
        const response = await fetch('/data/accounts/accounts.json');
        const accounts = await response.json();
        const userAccount = accounts.find(account => account.email === user.email);
        
        if (!userAccount) {
            alert('User account not found.');
            return false;
        }

        // Validate addresses and payment info
        if (!userAccount.shippingAddress || !userAccount.billingAddress || !userAccount.paymentInfo.cardNumber) {
            alert('Please complete your shipping address, billing address, and payment information before placing an order.');
            return false;
        }

        // Generate order ID
        const orderId = await generateOrderId();
        
        // Get current date and time
        const now = new Date();
        const datePlaced = now.toISOString().split('T')[0];
        const timePlaced = now.toTimeString().split(' ')[0];
        
        // Calculate totals
        const productsPrice = cartItems.reduce((sum, item) => sum + Number(item.price), 0);
        const shippingPrice = 5.00;
        const tax = productsPrice * 0.0725;
        const totalPrice = productsPrice + shippingPrice + tax;
        
        // Prepare items ordered with complete details
        const itemsOrdered = [];
        for (const cartItem of cartItems) {
            const itemDetails = await getItemDetails(cartItem.productId);
            if (!itemDetails) {
                alert(`Item ${cartItem.productName} not found in inventory.`);
                return false;
            }
            
            // Check if item is available in the selected size
            if (!itemDetails.SizesQuantity || !itemDetails.SizesQuantity[cartItem.size] || itemDetails.SizesQuantity[cartItem.size] <= 0) {
                alert(`Item ${cartItem.productName} in size ${cartItem.size} is out of stock.`);
                return false;
            }
            
            itemsOrdered.push({
                ProductID: cartItem.productId,
                ProductName: cartItem.productName,
                Brand: cartItem.brand,
                Description: itemDetails.Description,
                Category: cartItem.category,
                Price: Number(cartItem.price),
                SelectedSize: cartItem.size,
                Images: itemDetails.Images,
                Demographic: itemDetails.Demographic,
                Color: cartItem.color
            });
        }
        
        // Create order object
        const orderData = {
            OrderID: orderId,
            CustomerEmail: user.email,
            ShippingAddress: formatAddress(userAccount.shippingAddress),
            BillingAddress: formatAddress(userAccount.billingAddress),
            DatePlaced: datePlaced,
            TimePlaced: timePlaced,
            ItemsOrdered: itemsOrdered,
            ProductsPrice: productsPrice,
            ShippingPrice: shippingPrice,
            Tax: tax,
            TotalPrice: totalPrice,
            Status: "Ordered"
        };
        
        // Update item quantities
        for (const cartItem of cartItems) {
            const success = await updateItemQuantity(cartItem.productId, cartItem.size);
            if (!success) {
                alert(`Failed to update inventory for ${cartItem.productName}. Please try again.`);
                return false;
            }
        }
        
        // Create order
        const orderCreated = await createOrder(orderData);
        if (!orderCreated) {
            alert('Failed to create order. Please try again.');
            return false;
        }
        
        // Clear user cart
        const cartCleared = await clearUserCart();
        if (!cartCleared) {
            console.warn('Order created but failed to clear cart.');
        }
        
        alert(`Order placed successfully! Order ID: ${orderId}`);
        window.location.href = '/account/orders.html';
        return true;
        
    } catch (error) {
        console.error('Error processing order:', error);
        alert('An error occurred while processing your order. Please try again.');
        return false;
    }
}

// Initialize checkout page when loaded
document.addEventListener('DOMContentLoaded', function() {
    displayOrderSummary();
    loadUserAddresses();
    
    // Add event listener for submit button
    const submitButton = document.getElementById('place-order-btn');
    if (submitButton) {
        submitButton.addEventListener('click', processOrder);
    }
}); 