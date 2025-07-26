// Customer.js
// Customer class encapsulating signup, login, and account management logic

class Customer {
    /**
     * Extract form data and create account object with default values.
     * @param {HTMLFormElement} form
     * @returns {Object} account
     */
    static createAccountObject(form) {
        const inputs = form.querySelectorAll('input');
        const [firstNameInput, lastNameInput, emailInput, passwordInput] = inputs;
        return {
            firstName: firstNameInput.value.trim(),
            lastName: lastNameInput.value.trim(),
            email: emailInput.value.trim(),
            password: passwordInput.value,
            paymentInfo: {
                cardNumber: "",
                pin: "",
                nameOnCard: ""
            },
            shippingAddress: {
                street: "",
                city: "",
                state: "",
                zip: "",
                country: ""
            },
            billingAddress: {
                street: "",
                city: "",
                state: "",
                zip: "",
                country: ""
            },
            cart: [],
            orders: []
        };
    }

    /**
     * Send account data to server for user registration.
     * @param {Object} account
     * @returns {Promise<void>}
     */
    static async submitSignup(account) {
        try {
            const response = await fetch('/api/signup', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(account)
            });
            if (response.ok) {
                // Success: redirect or handle as needed
                window.location.href = '/access/login.html';
            } else {
                const error = await response.json();
                alert('Signup failed: ' + (error.message || 'Unknown error'));
            }
        } catch (err) {
            alert('Signup failed: ' + err.message);
        }
    }

    /**
     * Display an error message below the login form.
     * @param {string} message
     */
    static showError(message) {
        const errorMsg = document.getElementById('login-error');
        if (errorMsg) {
            errorMsg.textContent = message;
            errorMsg.style.display = 'block';
        }
    }

    /**
     * Hide the error message.
     */
    static hideError() {
        const errorMsg = document.getElementById('login-error');
        if (errorMsg) {
            errorMsg.textContent = '';
            errorMsg.style.display = 'none';
        }
    }

    /**
     * Store user info in localStorage as 'loggedInUser'.
     * @param {Object} user
     */
    static setLoggedInUser(user) {
        localStorage.setItem('loggedInUser', JSON.stringify(user));
    }

    /**
     * Extract email and password from the login form.
     * @param {HTMLFormElement} form
     * @returns {{ email: string, password: string }}
     */
    static getLoginFormValues(form) {
        const inputs = form.querySelectorAll('input');
        const [emailInput, passwordInput] = inputs;
        return {
            email: emailInput.value.trim(),
            password: passwordInput.value
        };
    }

    /**
     * Send login info to backend and return response data.
     * @param {string} email
     * @param {string} password
     * @returns {Promise<{data: any, ok: boolean}>}
     */
    static async submitLogin(email, password) {
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        return response.json().then(data => ({ data, ok: response.ok }));
    }

    /**
     * Populate user info on account pages and redirect to login if not logged in.
     */
    static populateUserInfo() {
        const user = JSON.parse(localStorage.getItem('loggedInUser'));
        const greeting = document.getElementById('dashboard-greeting');

        // Redirect to login if not logged in
        if (!user) {
            window.location.href = '/access/login.html';
            return;
        }

        // Get Account Details
        const firstNameInput = document.getElementById('first-name');
        const lastNameInput = document.getElementById('last-name');
        const emailInput = document.getElementById('email');
        const passwordInput = document.getElementById('password-display');

        // Get Shipping Address
        const shippingAddressInput = document.getElementById('shipping-address');
        const shippingCityInput = document.getElementById('shipping-city');
        const shippingStateInput = document.getElementById('shipping-state');
        const shippingZipInput = document.getElementById('shipping-zip');
        const shippingCountryInput = document.getElementById('shipping-country');

        // Get Billing Address
        const billingAddressInput = document.getElementById('billing-address');
        const billingCityInput = document.getElementById('billing-city');
        const billingStateInput = document.getElementById('billing-state');
        const billingZipInput = document.getElementById('billing-zip');
        const billingCountryInput = document.getElementById('billing-country');

        // Get Payment Info
        const cardNumberInput = document.getElementById('cardNumber');
        const expiryInput = document.getElementById('expiry');
        const cvvInput = document.getElementById('cvv');
        const nameOnCardInput = document.getElementById('nameOnCard');

        // Set Account Details
        if (firstNameInput) {
            firstNameInput.value = user.firstName;
            console.log(firstNameInput.value);
        } else { console.log('No first name input found'); }
        if (lastNameInput) {
            lastNameInput.value = user.lastName || '';
            console.log(lastNameInput.value);
        } else { console.log('No last name input found'); }
        if (emailInput) {
            emailInput.value = user.email || '';
            console.log(emailInput.value);
        } else { console.log('No email input found'); }

        // Set Shipping Address
        if (shippingAddressInput) {
            shippingAddressInput.value = user.shippingAddress?.street || '';
            console.log(shippingAddressInput.value);
        } else { console.log('No shipping address input found'); }
        if (shippingCityInput) {
            shippingCityInput.value = user.shippingAddress?.city || '';
            console.log(shippingCityInput.value);
        } else { console.log('No shipping city input found'); }
        if (shippingStateInput) {
            shippingStateInput.value = user.shippingAddress?.state || '';
            console.log(shippingStateInput.value);
        } else { console.log('No shipping state input found'); }
        if (shippingZipInput) {
            shippingZipInput.value = user.shippingAddress?.zip || '';
            console.log(shippingZipInput.value);
        } else { console.log('No shipping zip input found'); }
        if (shippingCountryInput) {
            shippingCountryInput.value = user.shippingAddress?.country || '';
            console.log(shippingCountryInput.value);
        } else { console.log('No shipping country input found'); }

        // Set Billing Address
        if (billingAddressInput) {
            billingAddressInput.value = user.billingAddress?.street || '';
            console.log(billingAddressInput.value);
        } else { console.log('No billing address input found'); }
        if (billingCityInput) {
            billingCityInput.value = user.billingAddress?.city || '';
            console.log(billingCityInput.value);
        } else { console.log('No billing city input found'); }
        if (billingStateInput) {
            billingStateInput.value = user.billingAddress?.state || '';
            console.log(billingStateInput.value);
        } else { console.log('No billing state input found'); }
        if (billingZipInput) {
            billingZipInput.value = user.billingAddress?.zip || '';
            console.log(billingZipInput.value);
        } else { console.log('No billing zip input found'); }
        if (billingCountryInput) {
            billingCountryInput.value = user.billingAddress?.country || '';
            console.log(billingCountryInput.value);
        } else { console.log('No billing country input found'); }

        // Set Payment Info
        if (cardNumberInput) {
            cardNumberInput.value = user.paymentInfo?.cardNumber || '';
            console.log(cardNumberInput.value);
        } else { console.log('No card number input found'); }   
        if (expiryInput) {
            expiryInput.value = user.paymentInfo?.expiry || '';
            console.log(expiryInput.value);
        } else { console.log('No expiry input found'); }
        if (cvvInput) {
            cvvInput.value = user.paymentInfo?.cvv || '';
            console.log(cvvInput.value);
        } else { console.log('No cvv input found'); }
        if (nameOnCardInput) {
            nameOnCardInput.value = user.paymentInfo?.nameOnCard || '';
            console.log(nameOnCardInput.value);
        } else { console.log('No name on card input found'); }

        // Set Greeting
        if (greeting && user.firstName) {
            greeting.textContent = `Welcome ${user.firstName},`;
            console.log(greeting.textContent);
        } else { console.log('No greeting found'); }
    }

    /**
     * Add input formatting and restrictions to payment card form fields.
     */
    static setupCardFormFormatting() {
        const cardInput = document.getElementById("cardNumber");
        const expiryInput = document.getElementById("expiry");
        const cvvInput = document.getElementById("cvv");
        const nameInput = document.getElementById("nameOnCard");
        if (!cardInput || !expiryInput || !cvvInput || !nameInput) return;

        // Format card number
        cardInput.addEventListener("input", () => {
            let val = cardInput.value.replace(/\D/g, ""); // Remove non-digits
            val = val.substring(0, 16); // Limit to 16 digits
            cardInput.value = val.replace(/(.{4})/g, "$1 ").trim(); // Add space every 4 digits
        });

        // Format expiry date
        expiryInput.addEventListener("input", () => {
            let val = expiryInput.value.replace(/\D/g, ""); // Remove non-digits
            if (val.length > 2) {
                val = val.substring(0, 4); // MMYY
                val = val.replace(/(\d{2})(\d{1,2})/, "$1/$2");
            }
            expiryInput.value = val;
        });

        // Restrict CVV to numbers only
        cvvInput.addEventListener("input", () => {
            cvvInput.value = cvvInput.value.replace(/\D/g, "").substring(0, 4);
        });

        // Optional: auto-uppercase name
        nameInput.addEventListener("input", () => {
            nameInput.value = nameInput.value.toUpperCase();
        });
    }

    /**
     * Initialize account page functionality.
     */
    static initAccount() {
        Customer.populateUserInfo();
        Customer.setupCardFormFormatting();

        // Disable save button by default
        const saveBtn = document.getElementById('save-settings');
        if (saveBtn) saveBtn.disabled = true;

        // Enable save button on any input change
        const formInputs = document.querySelectorAll(
            '#first-name, #last-name, #email, #shipping-address, #shipping-city, #shipping-state, #shipping-zip, #shipping-country, #billing-address, #billing-city, #billing-state, #billing-zip, #billing-country'
        );
        formInputs.forEach(input => {
            input.addEventListener('input', () => {
                if (saveBtn) saveBtn.disabled = false;
            });
        });

        // Save handler
        if (saveBtn) {
            saveBtn.addEventListener('click', async () => {
                const updatedUser = {
                    ...JSON.parse(localStorage.getItem('loggedInUser')),
                    firstName: document.getElementById('first-name').value,
                    lastName: document.getElementById('last-name').value,
                    email: document.getElementById('email').value,
                    shippingAddress: {
                        street: document.getElementById('shipping-address').value,
                        city: document.getElementById('shipping-city').value,
                        state: document.getElementById('shipping-state').value,
                        zip: document.getElementById('shipping-zip').value,
                        country: document.getElementById('shipping-country').value
                    },
                    billingAddress: {
                        street: document.getElementById('billing-address').value,
                        city: document.getElementById('billing-city').value,
                        state: document.getElementById('billing-state').value,
                        zip: document.getElementById('billing-zip').value,
                        country: document.getElementById('billing-country').value
                    }
                };

                // Send to backend
                const response = await fetch('/api/update-account', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(updatedUser)
                });

                if (response.ok) {
                    localStorage.setItem('loggedInUser', JSON.stringify(updatedUser));
                    saveBtn.disabled = true;
                    alert('Account updated!');
                } else {
                    alert('Failed to update account.');
                }
            });
        }
    }

    /**
     * Initialize signup form event listeners.
     */
    static initSignup() {
        const signupForm = document.querySelector('.signup-form');
        if (signupForm) {
            signupForm.addEventListener('submit', function(event) {
                event.preventDefault();
                const form = event.target;
                const account = Customer.createAccountObject(form);
                Customer.submitSignup(account);
            });
        }
    }

    /**
     * Initialize login form event listeners.
     */
    static initLogin() {
        const form = document.querySelector('.login-form');
        if (form) {
            form.addEventListener('submit', async function(event) {
                event.preventDefault();
                Customer.hideError();
                const { email, password } = Customer.getLoginFormValues(form);
                try {
                    const { data, ok } = await Customer.submitLogin(email, password);
                    if (ok && data.success) {
                        Customer.setLoggedInUser(data.user);
                        window.location.href = '../index.html';
                    } else {
                        Customer.showError(data.message || 'Username or password is incorrect.');
                    }
                } catch (err) {
                    Customer.showError('An error occurred. Please try again.');
                }
            });
        }
        Customer.hideError();
        console.log('Login page loaded');
    }
}

// Initialize forms when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Check which page we're on and initialize accordingly
    if (document.querySelector('.signup-form')) {
        Customer.initSignup();
    }
    if (document.querySelector('.login-form')) {
        Customer.initLogin();
    }
    if (document.querySelector('#dashboard-greeting') || document.querySelector('#save-settings')) {
        Customer.initAccount();
    }
}); 