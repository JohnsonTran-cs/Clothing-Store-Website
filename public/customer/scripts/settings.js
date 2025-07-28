// Settings functionality

document.addEventListener('DOMContentLoaded', function() {
    console.log('Settings page loaded');

    const saveBtn = document.getElementById('save-settings');
    if (!saveBtn) return;

    // Load and display current user information
    loadUserInfo();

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
                pin: '', // Not editable here
                nameOnCard: document.getElementById('nameOnCard')?.value.trim() || ''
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
        if (document.getElementById('nameOnCard')) {
            document.getElementById('nameOnCard').value = loggedInUser.paymentInfo.nameOnCard || '';
        }
    }

    console.log('User information loaded into form');
} 