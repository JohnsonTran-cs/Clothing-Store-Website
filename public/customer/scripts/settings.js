// Settings functionality

document.addEventListener('DOMContentLoaded', function() {
    console.log('Settings page loaded');

    const saveBtn = document.getElementById('save-settings');
    if (!saveBtn) return;

    // Load and display current user information
    loadUserInfo();

    // Setup payment validation
    setupPaymentValidation();

    // Get all input and select fields in the form
    const form = document.querySelector('.form');
    if (!form) return;
    const fields = form.querySelectorAll('input, select, textarea');

    fields.forEach(field => {
        field.addEventListener('input', () => {
            saveBtn.disabled = false;
        });
        field.addEventListener('change', () => {
            saveBtn.disabled = false;
        });
    });

    // Save button logic
    saveBtn.addEventListener('click', async function (e) {
        e.preventDefault();
        saveBtn.disabled = true;

        // Validate payment information before submission
        const cardNumber = document.getElementById('cardNumber')?.value.trim() || '';
        const expiry = document.getElementById('expiry')?.value.trim() || '';
        const cvv = document.getElementById('cvv')?.value.trim() || '';
        const nameOnCard = document.getElementById('nameOnCard')?.value.trim() || '';

        // Check if payment fields have been filled
        if (cardNumber || expiry || cvv || nameOnCard) {
            // Validate payment info
            const paymentValidation = validatePaymentInfo({
                cardNumber,
                expiry,
                cvv,
                nameOnCard
            });

            if (!paymentValidation.isValid) {
                // Clear all payment fields if validation fails
                clearPaymentFields();
                alert('Payment information is invalid. All payment fields have been cleared.');
                saveBtn.disabled = false;
                return;
            }
        }

        // Gather updated data from the form
        const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));
        if (!loggedInUser) {
            alert('No user logged in');
            return;
        }
        const email = loggedInUser.email;
        const updateData = {
            firstName: document.getElementById('first-name')?.value.trim() || '',
            lastName: document.getElementById('last-name')?.value.trim() || '',
            // Do not allow email change
            shippingAddress: {
                street: document.getElementById('shipping-address')?.value.trim() || '',
                city: document.getElementById('shipping-city')?.value.trim() || '',
                state: document.getElementById('shipping-state')?.value.trim() || '',
                zip: document.getElementById('shipping-zip')?.value.trim() || '',
                country: document.getElementById('shipping-country')?.value.trim() || ''
            },
            billingAddress: {
                street: document.getElementById('billing-address')?.value.trim() || '',
                city: document.getElementById('billing-city')?.value.trim() || '',
                state: document.getElementById('billing-state')?.value.trim() || '',
                zip: document.getElementById('billing-zip')?.value.trim() || '',
                country: document.getElementById('billing-country')?.value.trim() || ''
            },
            paymentInfo: {
                cardNumber: document.getElementById('cardNumber')?.value.trim() || '',
                expiry: document.getElementById('expiry')?.value.trim() || '',
                cvv: document.getElementById('cvv')?.value.trim() || '',
                nameOnCard: document.getElementById('nameOnCard')?.value.trim() || '',
                pin: '' // Not editable here
            }
        };

        try {
            const response = await fetch(`/api/accounts/${encodeURIComponent(email)}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updateData)
            });
            const result = await response.json();
            if (result.success) {
                // Update localStorage
                localStorage.setItem('loggedInUser', JSON.stringify(result.account));
                alert('Account updated successfully!');
            } else {
                alert('Failed to update account: ' + (result.error || 'Unknown error'));
            }
        } catch (error) {
            alert('Error updating account: ' + error.message);
        }
    });
});

// Luhn algorithm implementation for frontend validation
function luhnAlgorithm(cardNumber) {
    // Remove any spaces or dashes from the card number
    const cleanNumber = cardNumber.replace(/\s+/g, '').replace(/-/g, '');
    
    // Check if the number is numeric and has at least 13 digits
    if (!/^\d{13,19}$/.test(cleanNumber)) {
        return false;
    }
    
    let sum = 0;
    let isEven = false;
    
    // Process from right to left
    for (let i = cleanNumber.length - 1; i >= 0; i--) {
        let digit = parseInt(cleanNumber[i]);
        
        if (isEven) {
            digit *= 2;
            if (digit > 9) {
                digit = digit - 9;
            }
        }
        
        sum += digit;
        isEven = !isEven;
    }
    
    // Card number is valid if sum is divisible by 10
    return sum % 10 === 0;
}

// Validate payment information
function validatePaymentInfo(paymentInfo) {
    const { cardNumber, expiry, cvv, nameOnCard } = paymentInfo;
    
    // Check if all required fields are present
    if (!cardNumber || !expiry || !cvv || !nameOnCard) {
        return {
            isValid: false,
            message: 'All payment fields are required'
        };
    }
    
    // Validate card number format (basic check)
    const cleanCardNumber = cardNumber.replace(/\s+/g, '').replace(/-/g, '');
    if (!/^\d{13,19}$/.test(cleanCardNumber)) {
        return {
            isValid: false,
            message: 'Invalid card number format'
        };
    }
    
    // Validate expiry date format (MM/YY)
    if (!/^\d{2}\/\d{2}$/.test(expiry)) {
        return {
            isValid: false,
            message: 'Invalid expiry date format (use MM/YY)'
        };
    }
    
    // Validate CVV (3-4 digits)
    if (!/^\d{3,4}$/.test(cvv)) {
        return {
            isValid: false,
            message: 'Invalid CVV (must be 3-4 digits)'
        };
    }
    
    // Validate name on card
    if (nameOnCard.trim().length < 2) {
        return {
            isValid: false,
            message: 'Name on card is required'
        };
    }
    
    // Check if card number passes Luhn algorithm
    const passesLuhn = luhnAlgorithm(cardNumber);
    
    // For this project, we only accept cards that FAIL the Luhn algorithm
    if (passesLuhn) {
        return {
            isValid: false,
            message: 'This appears to be a real credit card number. For this project, please use a test card number that does not pass validation.'
        };
    }
    
    return {
        isValid: true,
        message: 'Payment information validated successfully (test card)'
    };
}

// Setup payment validation with visual feedback
function setupPaymentValidation() {
    const cardNumberField = document.getElementById('cardNumber');
    const expiryField = document.getElementById('expiry');
    const cvvField = document.getElementById('cvv');
    const nameOnCardField = document.getElementById('nameOnCard');
    
    if (!cardNumberField) return;

    // Create icon container for card number field
    const iconContainer = document.createElement('div');
    iconContainer.className = 'card-validation-icon';
    iconContainer.style.cssText = `
        position: absolute;
        right: 10px;
        top: 50%;
        transform: translateY(-50%);
        width: 20px;
        height: 20px;
        display: none;
        pointer-events: none;
    `;
    
    // Make card number field container relative for absolute positioning
    const cardNumberContainer = cardNumberField.parentElement;
    cardNumberContainer.style.position = 'relative';
    cardNumberContainer.appendChild(iconContainer);

    // Add input event listeners for real-time validation
    [cardNumberField, expiryField, cvvField, nameOnCardField].forEach(field => {
        if (field) {
            field.addEventListener('blur', () => {
                validateAndShowIcon();
            });
            
            field.addEventListener('input', () => {
                // Hide icon while typing
                iconContainer.style.display = 'none';
            });
        }
    });

    function validateAndShowIcon() {
        const paymentInfo = {
            cardNumber: cardNumberField.value.trim(),
            expiry: expiryField?.value.trim() || '',
            cvv: cvvField?.value.trim() || '',
            nameOnCard: nameOnCardField?.value.trim() || ''
        };
        
        // Only validate if card number has content
        if (paymentInfo.cardNumber) {
            const validation = validatePaymentInfo(paymentInfo);
            
            // Show appropriate icon
            if (validation.isValid) {
                showIcon('accept');
            } else {
                showIcon('reject');
            }
        } else {
            // Hide icon if no card number
            iconContainer.style.display = 'none';
        }
    }

    function showIcon(type) {
        iconContainer.innerHTML = `<img src="/assets/icons/${type}.svg" alt="${type}" style="width: 100%; height: 100%;">`;
        iconContainer.style.display = 'block';
    }
}

// Clear all payment fields
function clearPaymentFields() {
    const fields = ['cardNumber', 'expiry', 'cvv', 'nameOnCard'];
    fields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.value = '';
        }
    });
    
    // Hide validation icon
    const iconContainer = document.querySelector('.card-validation-icon');
    if (iconContainer) {
        iconContainer.style.display = 'none';
    }
}

// Load user information into form fields
function loadUserInfo() {
    const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));
    if (!loggedInUser) {
        return;
    }

    // Populate account details
    if (document.getElementById('first-name')) {
        document.getElementById('first-name').value = loggedInUser.firstName || '';
    }
    if (document.getElementById('last-name')) {
        document.getElementById('last-name').value = loggedInUser.lastName || '';
    }
    if (document.getElementById('email')) {
        document.getElementById('email').value = loggedInUser.email || '';
    }

    // Populate shipping address
    if (loggedInUser.shippingAddress) {
        if (document.getElementById('shipping-address')) {
            document.getElementById('shipping-address').value = loggedInUser.shippingAddress.street || '';
        }
        if (document.getElementById('shipping-city')) {
            document.getElementById('shipping-city').value = loggedInUser.shippingAddress.city || '';
        }
        if (document.getElementById('shipping-state')) {
            document.getElementById('shipping-state').value = loggedInUser.shippingAddress.state || '';
        }
        if (document.getElementById('shipping-zip')) {
            document.getElementById('shipping-zip').value = loggedInUser.shippingAddress.zip || '';
        }
        if (document.getElementById('shipping-country')) {
            document.getElementById('shipping-country').value = loggedInUser.shippingAddress.country || '';
        }
    }

    // Populate billing address
    if (loggedInUser.billingAddress) {
        if (document.getElementById('billing-address')) {
            document.getElementById('billing-address').value = loggedInUser.billingAddress.street || '';
        }
        if (document.getElementById('billing-city')) {
            document.getElementById('billing-city').value = loggedInUser.billingAddress.city || '';
        }
        if (document.getElementById('billing-state')) {
            document.getElementById('billing-state').value = loggedInUser.billingAddress.state || '';
        }
        if (document.getElementById('billing-zip')) {
            document.getElementById('billing-zip').value = loggedInUser.billingAddress.zip || '';
        }
        if (document.getElementById('billing-country')) {
            document.getElementById('billing-country').value = loggedInUser.billingAddress.country || '';
        }
    }

    // Populate payment information
    if (loggedInUser.paymentInfo) {
        if (document.getElementById('cardNumber')) {
            document.getElementById('cardNumber').value = loggedInUser.paymentInfo.cardNumber || '';
        }
        if (document.getElementById('expiry')) {
            document.getElementById('expiry').value = loggedInUser.paymentInfo.expiry || '';
        }
        if (document.getElementById('cvv')) {
            document.getElementById('cvv').value = loggedInUser.paymentInfo.cvv || '';
        }
        if (document.getElementById('nameOnCard')) {
            document.getElementById('nameOnCard').value = loggedInUser.paymentInfo.nameOnCard || '';
        }
    }

    console.log('User information loaded into form');
}

// Delete account functionality
document.addEventListener('DOMContentLoaded', function() {
    const deleteBtn = document.getElementById('delete-account');
    if (!deleteBtn) return;

    deleteBtn.addEventListener('click', async function(e) {
        e.preventDefault();
        
        // Show confirmation dialog
        const confirmed = confirm('Are you sure you want to delete your account? This action cannot be undone.');
        
        if (!confirmed) {
            return;
        }

        // Get the logged-in user
        const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));
        if (!loggedInUser) {
            alert('No user logged in');
            return;
        }

        const email = loggedInUser.email;

        try {
            const response = await fetch(`/api/accounts/${encodeURIComponent(email)}`, {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' }
            });
            
            const result = await response.json();
            
            if (result.success) {
                // Clear localStorage
                localStorage.removeItem('loggedInUser');
                
                // Show success message
                alert('Account deleted successfully. You will be redirected to the home page.');
                
                // Redirect to home page
                window.location.href = '/index.html';
            } else {
                alert('Failed to delete account: ' + (result.error || 'Unknown error'));
            }
        } catch (error) {
            alert('Error deleting account: ' + error.message);
        }
    });
}); 