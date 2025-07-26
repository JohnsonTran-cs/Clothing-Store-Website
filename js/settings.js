// Settings.js
// Settings class encapsulating all settings page functionality

class Settings {
    static originalFormData = {};
    static hasChanges = false;

    /**
     * Get the currently logged in user from localStorage.
     * @returns {object|null} user object or null
     */
    static getLoggedInUser() {
        const user = localStorage.getItem('loggedInUser');
        return user ? JSON.parse(user) : null;
    }

    /**
     * Load user data from accounts.json and populate form fields.
     */
    static async loadUserData() {
        const user = Settings.getLoggedInUser();
        if (!user) {
            window.location.href = '/access/login.html';
            return;
        }

        try {
            const response = await fetch('/data/accounts/accounts.json');
            const accounts = await response.json();
            
            const userAccount = accounts.find(account => account.email === user.email);
            if (!userAccount) {
                console.error('User account not found');
                return;
            }

            // Populate form fields
            Settings.populateFormFields(userAccount);
        } catch (error) {
            console.error('Error loading user data:', error);
        }
    }

    /**
     * Fill form fields with user account data.
     * @param {object} userAccount
     */
    static populateFormFields(userAccount) {
        // Account details
        const firstNameField = document.getElementById('first-name');
        const lastNameField = document.getElementById('last-name');
        const emailField = document.getElementById('email');
        const passwordDisplayField = document.getElementById('password-display');

        if (firstNameField) firstNameField.value = userAccount.firstName || '';
        if (lastNameField) lastNameField.value = userAccount.lastName || '';
        if (emailField) emailField.value = userAccount.email || '';
        if (passwordDisplayField) passwordDisplayField.value = '••••••••';

        // Shipping address
        if (userAccount.shippingAddress) {
            const shippingFields = {
                'shipping-address': userAccount.shippingAddress.street,
                'shipping-city': userAccount.shippingAddress.city,
                'shipping-state': userAccount.shippingAddress.state,
                'shipping-zip': userAccount.shippingAddress.zip,
                'shipping-country': userAccount.shippingAddress.country
            };

            Object.entries(shippingFields).forEach(([id, value]) => {
                const field = document.getElementById(id);
                if (field) field.value = value || '';
            });
        }

        // Billing address
        if (userAccount.billingAddress) {
            const billingFields = {
                'billing-address': userAccount.billingAddress.street,
                'billing-city': userAccount.billingAddress.city,
                'billing-state': userAccount.billingAddress.state,
                'billing-zip': userAccount.billingAddress.zip,
                'billing-country': userAccount.billingAddress.country
            };

            Object.entries(billingFields).forEach(([id, value]) => {
                const field = document.getElementById(id);
                if (field) field.value = value || '';
            });
        }

        // Payment information
        if (userAccount.paymentInfo) {
            // Mask card number - show only last 4 digits
            const cardNumber = userAccount.paymentInfo.cardNumber || '';
            const maskedCardNumber = cardNumber.length > 4 ? 
                '*'.repeat(cardNumber.length - 4) + cardNumber.slice(-4) : 
                cardNumber;
            
            const paymentFields = {
                'cardNumber': maskedCardNumber,
                'expiry': userAccount.paymentInfo.expiry,
                'cvv': userAccount.paymentInfo.cvv ? '*'.repeat(userAccount.paymentInfo.cvv.length) : '',
                'nameOnCard': userAccount.paymentInfo.nameOnCard
            };

            Object.entries(paymentFields).forEach(([id, value]) => {
                const field = document.getElementById(id);
                if (field) field.value = value || '';
            });
        }

        // Store original form data for comparison
        Settings.storeOriginalFormData();
    }

    /**
     * Display the password change popup.
     */
    static showPasswordPopup() {
        const popup = document.getElementById('password-popup');
        if (popup) {
            popup.classList.add('active');
            
            // Focus on first input
            const currentPasswordField = document.getElementById('current-password');
            if (currentPasswordField) currentPasswordField.focus();
        }
    }

    /**
     * Hide the password change popup.
     */
    static hidePasswordPopup() {
        const popup = document.getElementById('password-popup');
        if (popup) {
            popup.classList.remove('active');
            
            // Clear form
            const passwordForm = document.getElementById('password-form');
            if (passwordForm) passwordForm.reset();
        }
    }

    /**
     * Check if new password and confirm password match.
     * @param {string} newPassword
     * @param {string} confirmPassword
     * @returns {boolean}
     */
    static validatePasswordMatch(newPassword, confirmPassword) {
        return newPassword === confirmPassword;
    }

    /**
     * Check if password meets minimum requirements.
     * @param {string} password
     * @returns {{valid: boolean, message: string}}
     */
    static validatePasswordStrength(password) {
        if (password.length < 1) {
            return { valid: false, message: 'Password cannot be empty.' };
        }
        
        return { valid: true, message: '' };
    }

    /**
     * Update user password using server endpoint.
     * @param {string} currentPassword
     * @param {string} newPassword
     * @returns {Promise<boolean>}
     */
    static async updatePassword(currentPassword, newPassword) {
        const user = Settings.getLoggedInUser();
        if (!user) return false;

        try {
            // First, get current user data to verify password
            const response = await fetch('/data/accounts/accounts.json');
            const accounts = await response.json();
            
            const userAccount = accounts.find(account => account.email === user.email);
            if (!userAccount) {
                throw new Error('User not found');
            }

            // Verify current password
            if (userAccount.password !== currentPassword) {
                throw new Error('Current password is incorrect');
            }

            // Update password in user account
            const updatedUser = {
                ...userAccount,
                password: newPassword
            };

            // Use server endpoint to update account
            const updateResponse = await fetch('/api/update-account', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(updatedUser)
            });

            if (!updateResponse.ok) {
                throw new Error('Failed to update password');
            }

            return true;
        } catch (error) {
            console.error('Error updating password:', error);
            throw error;
        }
    }

    /**
     * Handle password change form submission.
     * @param {Event} event
     */
    static async handlePasswordFormSubmission(event) {
        event.preventDefault();
        
        const currentPasswordField = document.getElementById('current-password');
        const newPasswordField = document.getElementById('new-password');
        const confirmPasswordField = document.getElementById('confirm-password');

        if (!currentPasswordField || !newPasswordField || !confirmPasswordField) {
            alert('Password fields not found.');
            return;
        }

        const currentPassword = currentPasswordField.value;
        const newPassword = newPasswordField.value;
        const confirmPassword = confirmPasswordField.value;

        // Validate password match
        if (!Settings.validatePasswordMatch(newPassword, confirmPassword)) {
            alert('New passwords do not match.');
            return;
        }

        // Validate password strength
        const strengthValidation = Settings.validatePasswordStrength(newPassword);
        if (!strengthValidation.valid) {
            alert(strengthValidation.message);
            return;
        }

        try {
            await Settings.updatePassword(currentPassword, newPassword);
            alert('Password updated successfully!');
            Settings.hidePasswordPopup();
        } catch (error) {
            alert('Error updating password: ' + error.message);
        }
    }

    /**
     * Store the current form data for comparison.
     */
    static storeOriginalFormData() {
        Settings.originalFormData = {
            firstName: document.getElementById('first-name')?.value || '',
            lastName: document.getElementById('last-name')?.value || '',
            email: document.getElementById('email')?.value || '',
            shippingAddress: {
                street: document.getElementById('shipping-address')?.value || '',
                city: document.getElementById('shipping-city')?.value || '',
                state: document.getElementById('shipping-state')?.value || '',
                zip: document.getElementById('shipping-zip')?.value || '',
                country: document.getElementById('shipping-country')?.value || ''
            },
            billingAddress: {
                street: document.getElementById('billing-address')?.value || '',
                city: document.getElementById('billing-city')?.value || '',
                state: document.getElementById('billing-state')?.value || '',
                zip: document.getElementById('billing-zip')?.value || '',
                country: document.getElementById('billing-country')?.value || ''
            },
            paymentInfo: {
                cardNumber: document.getElementById('cardNumber')?.value || '',
                expiry: document.getElementById('expiry')?.value || '',
                cvv: document.getElementById('cvv')?.value || '',
                nameOnCard: document.getElementById('nameOnCard')?.value || ''
            }
        };
    }

    /**
     * Compare current form data with original data.
     */
    static checkFormChanges() {
        const currentData = {
            firstName: document.getElementById('first-name')?.value || '',
            lastName: document.getElementById('last-name')?.value || '',
            email: document.getElementById('email')?.value || '',
            shippingAddress: {
                street: document.getElementById('shipping-address')?.value || '',
                city: document.getElementById('shipping-city')?.value || '',
                state: document.getElementById('shipping-state')?.value || '',
                zip: document.getElementById('shipping-zip')?.value || '',
                country: document.getElementById('shipping-country')?.value || ''
            },
            billingAddress: {
                street: document.getElementById('billing-address')?.value || '',
                city: document.getElementById('billing-city')?.value || '',
                state: document.getElementById('billing-state')?.value || '',
                zip: document.getElementById('billing-zip')?.value || '',
                country: document.getElementById('billing-country')?.value || ''
            },
            paymentInfo: {
                cardNumber: document.getElementById('cardNumber')?.value || '',
                expiry: document.getElementById('expiry')?.value || '',
                cvv: document.getElementById('cvv')?.value || '',
                nameOnCard: document.getElementById('nameOnCard')?.value || ''
            }
        };

        Settings.hasChanges = JSON.stringify(currentData) !== JSON.stringify(Settings.originalFormData);
        Settings.updateSaveButtonState();
    }

    /**
     * Enable or disable save button based on form changes.
     */
    static updateSaveButtonState() {
        const saveButton = document.getElementById('save-settings');
        if (saveButton) {
            saveButton.disabled = !Settings.hasChanges;
        }
    }

    /**
     * Collect current form data into user account structure.
     * @returns {object|null}
     */
    static getCurrentFormData() {
        const user = Settings.getLoggedInUser();
        if (!user) return null;

        return {
            firstName: document.getElementById('first-name')?.value || '',
            lastName: document.getElementById('last-name')?.value || '',
            email: document.getElementById('email')?.value || '',
            password: user.password, // Keep existing password
            shippingAddress: {
                street: document.getElementById('shipping-address')?.value || '',
                city: document.getElementById('shipping-city')?.value || '',
                state: document.getElementById('shipping-state')?.value || '',
                zip: document.getElementById('shipping-zip')?.value || '',
                country: document.getElementById('shipping-country')?.value || ''
            },
            billingAddress: {
                street: document.getElementById('billing-address')?.value || '',
                city: document.getElementById('billing-city')?.value || '',
                state: document.getElementById('billing-state')?.value || '',
                zip: document.getElementById('billing-zip')?.value || '',
                country: document.getElementById('billing-country')?.value || ''
            },
            paymentInfo: {
                cardNumber: document.getElementById('cardNumber')?.value || '',
                expiry: document.getElementById('expiry')?.value || '',
                cvv: document.getElementById('cvv')?.value || '',
                nameOnCard: document.getElementById('nameOnCard')?.value || ''
            },
            cart: user.cart || [],
            orders: user.orders || []
        };
    }

    /**
     * Save current form data to user account.
     */
    static async saveSettings() {
        const userAccount = Settings.getCurrentFormData();
        if (!userAccount) {
            alert('User not found. Please log in again.');
            return;
        }

        try {
            const response = await fetch('/api/update-account', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(userAccount)
            });

            if (!response.ok) {
                throw new Error('Failed to save settings');
            }

            // Update localStorage with new user data
            const { password, ...userWithoutPassword } = userAccount;
            localStorage.setItem('loggedInUser', JSON.stringify(userWithoutPassword));

            // Reset form state
            Settings.storeOriginalFormData();
            Settings.hasChanges = false;
            Settings.updateSaveButtonState();

            alert('Settings saved successfully!');
        } catch (error) {
            console.error('Error saving settings:', error);
            alert('Error saving settings: ' + error.message);
        }
    }

    /**
     * Delete user account using server endpoint.
     */
    static async deleteAccount() {
        const user = Settings.getLoggedInUser();
        if (!user) {
            alert('User not found. Please log in again.');
            return;
        }

        // Confirm deletion
        if (!confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
            return;
        }

        // Double confirmation
        if (!confirm('This will permanently delete your account and all associated data. Are you absolutely sure?')) {
            return;
        }

        try {
            // Log the email being sent for debugging
            console.log('Attempting to delete account with email:', user.email);
            
            // Use server endpoint to delete account
            const response = await fetch('/api/delete-account', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email: user.email })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to delete account');
            }

            // Clear localStorage
            localStorage.removeItem('loggedInUser');
            
            // Show success message and redirect
            alert('Account deleted successfully. You will be redirected to the home page.');
            
            // Redirect to home page after a short delay
            setTimeout(() => {
                window.location.href = '/index.html';
            }, 1000);
        } catch (error) {
            console.error('Error deleting account:', error);
            alert('Error deleting account: ' + error.message);
        }
    }

    /**
     * Add event listeners for password popup functionality.
     */
    static setupPasswordEventListeners() {
        // Edit password button
        const editPasswordBtn = document.getElementById('edit-password');
        if (editPasswordBtn) {
            editPasswordBtn.addEventListener('click', Settings.showPasswordPopup);
        }

        // Close popup button
        const closePopupBtn = document.getElementById('close-password-popup');
        if (closePopupBtn) {
            closePopupBtn.addEventListener('click', Settings.hidePasswordPopup);
        }

        // Cancel button
        const cancelBtn = document.getElementById('cancel-password');
        if (cancelBtn) {
            cancelBtn.addEventListener('click', Settings.hidePasswordPopup);
        }

        // Password form submission
        const passwordForm = document.getElementById('password-form');
        if (passwordForm) {
            passwordForm.addEventListener('submit', Settings.handlePasswordFormSubmission);
        }

        // Close popup when clicking outside
        const popupOverlay = document.getElementById('password-popup');
        if (popupOverlay) {
            popupOverlay.addEventListener('click', (event) => {
                if (event.target === popupOverlay) {
                    Settings.hidePasswordPopup();
                }
            });
        }
    }

    /**
     * Add event listeners to detect form changes.
     */
    static setupFormChangeListeners() {
        const formFields = [
            'first-name', 'last-name', 'email',
            'shipping-address', 'shipping-city', 'shipping-state', 'shipping-zip', 'shipping-country',
            'billing-address', 'billing-city', 'billing-state', 'billing-zip', 'billing-country',
            'cardNumber', 'expiry', 'cvv', 'nameOnCard'
        ];

        formFields.forEach(fieldId => {
            const field = document.getElementById(fieldId);
            if (field) {
                field.addEventListener('input', Settings.checkFormChanges);
                field.addEventListener('change', Settings.checkFormChanges);
            }
        });

        // Save button
        const saveButton = document.getElementById('save-settings');
        if (saveButton) {
            saveButton.addEventListener('click', Settings.saveSettings);
        }

        // Delete account button
        const deleteButton = document.getElementById('delete-account');
        if (deleteButton) {
            deleteButton.addEventListener('click', Settings.deleteAccount);
        }
    }

    /**
     * Initialize the settings page.
     */
    static async init() {
        await Settings.loadUserData();
        Settings.setupPasswordEventListeners();
        Settings.setupFormChangeListeners();
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    Settings.init();
}); 