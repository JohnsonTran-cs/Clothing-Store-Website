document.addEventListener('DOMContentLoaded', function() {
    const saveBtn = document.getElementById('save-settings');
    if (saveBtn) {
        loadUserInfo();
        setupPaymentValidation();
        setupFormListeners();
        setupSaveButton();
    }

    const deleteBtn = document.getElementById('delete-account');
    if (deleteBtn) {
        setupDeleteButton();
    }
});

function setupFormListeners() {
    const form = document.querySelector('.form');
    if (!form) return;
    
    const fields = form.querySelectorAll('input, select, textarea');
    const saveBtn = document.getElementById('save-settings');

    fields.forEach(field => {
        field.addEventListener('input', () => {
            if (saveBtn) saveBtn.disabled = false;
        });
        field.addEventListener('change', () => {
            if (saveBtn) saveBtn.disabled = false;
        });
    });
}

function setupSaveButton() {
    const saveBtn = document.getElementById('save-settings');
    if (!saveBtn) return;

    saveBtn.addEventListener('click', async function (e) {
        e.preventDefault();
        saveBtn.disabled = true;

        const paymentInfo = getPaymentInfo();
        if (hasPaymentInfo(paymentInfo)) {
            const paymentValidation = validatePaymentInfo(paymentInfo);
            if (!paymentValidation.isValid) {
                clearPaymentFields();
                showNotification('Payment information is invalid. All payment fields have been cleared.', 'error');
                saveBtn.disabled = false;
                return;
            }
        }

        const user = getCurrentUser();
        if (!user) {
            showNotification('No user logged in', 'error');
            return;
        }

        const updateData = buildUpdateData();
        
        try {
            const response = await fetch(`/api/accounts/${encodeURIComponent(user.email)}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updateData)
            });
            const result = await response.json();
            
            if (result.success) {
                localStorage.setItem('loggedInUser', JSON.stringify(result.account));
                showNotification('Account updated successfully!', 'success');
            } else {
                showNotification('Failed to update account: ' + (result.error || 'Unknown error'), 'error');
            }
        } catch (error) {
            showNotification('Error updating account: ' + error.message, 'error');
        }
        
        saveBtn.disabled = false;
    });
}

function setupDeleteButton() {
    const deleteBtn = document.getElementById('delete-account');
    if (!deleteBtn) return;

    deleteBtn.addEventListener('click', async function(e) {
        e.preventDefault();
        
        const confirmed = confirm('Are you sure you want to delete your account? This action cannot be undone.');
        if (!confirmed) return;

        const user = getCurrentUser();
        if (!user) {
            showNotification('No user logged in', 'error');
            return;
        }

        try {
            const response = await fetch(`/api/accounts/${encodeURIComponent(user.email)}`, {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' }
            });
            
            const result = await response.json();
            
            if (result.success) {
                localStorage.removeItem('loggedInUser');
                showNotification('Account deleted successfully. You will be redirected to the home page.', 'success');
                setTimeout(() => {
                    window.location.href = '/index.html';
                }, 2000);
            } else {
                showNotification('Failed to delete account: ' + (result.error || 'Unknown error'), 'error');
            }
        } catch (error) {
            showNotification('Error deleting account: ' + error.message, 'error');
        }
    });
}

function getPaymentInfo() {
    return {
        cardNumber: document.getElementById('cardNumber')?.value.trim() || '',
        expiry: document.getElementById('expiry')?.value.trim() || '',
        cvv: document.getElementById('cvv')?.value.trim() || '',
        nameOnCard: document.getElementById('nameOnCard')?.value.trim() || ''
    };
}

function hasPaymentInfo(paymentInfo) {
    return paymentInfo.cardNumber || paymentInfo.expiry || paymentInfo.cvv || paymentInfo.nameOnCard;
}

function buildUpdateData() {
    return {
        firstName: document.getElementById('first-name')?.value.trim() || '',
        lastName: document.getElementById('last-name')?.value.trim() || '',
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
            pin: ''
        }
    };
}

function getCurrentUser() {
    const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));
    if (!loggedInUser || !loggedInUser.email) {
        return null;
    }
    return loggedInUser;
}

function luhnAlgorithm(cardNumber) {
    let cleanNumber = cardNumber.replace(/[\s-]/g, '');
    
    if (cleanNumber.length < 13 || cleanNumber.length > 19) return false;
    
    if (!/^\d+$/.test(cleanNumber)) return false;
    
    let totalSum = 0;
    let shouldDouble = false;
    
    for (let i = cleanNumber.length - 1; i >= 0; i--) {
        let currentDigit = parseInt(cleanNumber[i]);
        
        if (shouldDouble) {
            currentDigit = currentDigit * 2;
            
            if (currentDigit >= 10) {
                currentDigit = currentDigit - 9;
            }
        }
        
        totalSum = totalSum + currentDigit;
        shouldDouble = !shouldDouble;
    }
    
    return totalSum % 10 === 0;
}

function validatePaymentInfo(paymentInfo) {
    const { cardNumber, expiry, cvv, nameOnCard } = paymentInfo;
    
    if (!cardNumber || !expiry || !cvv || !nameOnCard) {
        return {
            isValid: false,
            message: 'All payment fields are required'
        };
    }
    
    const cleanCardNumber = cardNumber.replace(/\s+/g, '').replace(/-/g, '');
    if (!/^\d{13,19}$/.test(cleanCardNumber)) {
        return {
            isValid: false,
            message: 'Invalid card number format'
        };
    }
    
    if (!/^\d{2}\/\d{2}$/.test(expiry)) {
        return {
            isValid: false,
            message: 'Invalid expiry date format (use MM/YY)'
        };
    }
    
    if (!/^\d{3,4}$/.test(cvv)) {
        return {
            isValid: false,
            message: 'Invalid CVV (must be 3-4 digits)'
        };
    }
    
    if (nameOnCard.trim().length < 2) {
        return {
            isValid: false,
            message: 'Name on card is required'
        };
    }
    
    const passesLuhn = luhnAlgorithm(cardNumber);
    
    if (passesLuhn) {
        return {
            isValid: false,
            message: 'For this project, we do not want to accept real credit card numbers. Please use a test card number that does not pass Luhn\'s algorithm.'
        };
    }
    
    return {
        isValid: true,
        message: 'Payment information accepted'
    };
}

function setupPaymentValidation() {
    const cardNumberField = document.getElementById('cardNumber');
    const expiryField = document.getElementById('expiry');
    const cvvField = document.getElementById('cvv');
    const nameOnCardField = document.getElementById('nameOnCard');
    
    if (!cardNumberField) return;

    const iconContainer = createValidationIcon();
    const cardNumberContainer = cardNumberField.parentElement;
    cardNumberContainer.style.position = 'relative';
    cardNumberContainer.appendChild(iconContainer);

    setupFieldListeners([cardNumberField, expiryField, cvvField, nameOnCardField], iconContainer);
}

function createValidationIcon() {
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
    return iconContainer;
}

function setupFieldListeners(fields, iconContainer) {
    fields.forEach(field => {
        if (field) {
            field.addEventListener('blur', () => {
                validateAndShowIcon(iconContainer);
            });
            
            field.addEventListener('input', () => {
                iconContainer.style.display = 'none';
            });
        }
    });
}

function validateAndShowIcon(iconContainer) {
    const paymentInfo = getPaymentInfo();
    
    if (paymentInfo.cardNumber) {
        const validation = validatePaymentInfo(paymentInfo);
        
        if (validation.isValid) {
            showIcon(iconContainer, 'accept');
        } else {
            showIcon(iconContainer, 'reject');
        }
    } else {
        iconContainer.style.display = 'none';
    }
}

function showIcon(iconContainer, type) {
    iconContainer.innerHTML = `<img src="/assets/icons/${type}.svg" alt="${type}" style="width: 100%; height: 100%;">`;
    iconContainer.style.display = 'block';
}

function clearPaymentFields() {
    const fields = ['cardNumber', 'expiry', 'cvv', 'nameOnCard'];
    fields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.value = '';
        }
    });
    
    const iconContainer = document.querySelector('.card-validation-icon');
    if (iconContainer) {
        iconContainer.style.display = 'none';
    }
}

function loadUserInfo() {
    const user = getCurrentUser();
    if (!user) return;

    populateField('first-name', user.firstName);
    populateField('last-name', user.lastName);
    populateField('email', user.email);

    if (user.shippingAddress) {
        populateField('shipping-address', user.shippingAddress.street);
        populateField('shipping-city', user.shippingAddress.city);
        populateField('shipping-state', user.shippingAddress.state);
        populateField('shipping-zip', user.shippingAddress.zip);
        populateField('shipping-country', user.shippingAddress.country);
    }

    if (user.billingAddress) {
        populateField('billing-address', user.billingAddress.street);
        populateField('billing-city', user.billingAddress.city);
        populateField('billing-state', user.billingAddress.state);
        populateField('billing-zip', user.billingAddress.zip);
        populateField('billing-country', user.billingAddress.country);
    }

    if (user.paymentInfo) {
        populateField('cardNumber', user.paymentInfo.cardNumber);
        populateField('expiry', user.paymentInfo.expiry);
        populateField('cvv', user.paymentInfo.cvv);
        populateField('nameOnCard', user.paymentInfo.nameOnCard);
    }

    console.log('User information loaded into form');
}

function populateField(fieldId, value) {
    const field = document.getElementById(fieldId);
    if (field) {
        field.value = value || '';
    }
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 1000;
        background-color: ${type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : '#007bff'};
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 3000);
} 