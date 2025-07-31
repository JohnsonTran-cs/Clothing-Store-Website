// Form submission handler for signup
async function submitSignupForm(event) {
    event.preventDefault();
    
    try {
        const formData = {
            firstName: document.getElementById('firstName').value.trim(),
            lastName: document.getElementById('lastName').value.trim(),
            email: document.getElementById('email').value.trim(),
            password: document.getElementById('password').value
        };

        // Validate form data
        if (!formData.firstName || !formData.lastName || !formData.email || !formData.password) {
            throw new Error('All fields are required');
        }

        // Send to server
        const response = await fetch('/api/accounts', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });

        const result = await response.json();

        if (result.success) {
            alert('Account created successfully!');
            window.location.href = '/customer/pages/access/login.html';
        } else {
            throw new Error(result.error || 'Failed to create account');
        }

    } catch (error) {
        console.error('Error:', error);
        alert('Error: ' + error.message);
    }
}

// Form submission handler for login
async function submitLoginForm(event) {
    event.preventDefault();
    
    try {
        const formData = {
            email: document.getElementById('login-email').value.trim(),
            password: document.getElementById('login-password').value
        };

        // Validate form data
        if (!formData.email || !formData.password) {
            throw new Error('Email and password are required');
        }

        // Send to server
        const response = await fetch('/api/accounts/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });

        const result = await response.json();

        if (result.success) {
            // Store user data in sessionStorage for later use
            sessionStorage.setItem('user', JSON.stringify(result.account));
            sessionStorage.setItem('isLoggedIn', 'true');
            
            // Also store in localStorage for menu bar compatibility
            localStorage.setItem('loggedInUser', JSON.stringify(result.account));
            
            window.location.href = '/customer/pages/account/account.html';
        } else {
            // Show error message in the form
            const errorElement = document.getElementById('login-error');
            if (errorElement) {
                errorElement.textContent = result.error || 'Login failed';
                errorElement.style.display = 'block';
            } else {
                throw new Error(result.error || 'Login failed');
            }
        }

    } catch (error) {
        console.error('Error:', error);
        const errorElement = document.getElementById('login-error');
        if (errorElement) {
            errorElement.textContent = 'Error: ' + error.message;
            errorElement.style.display = 'block';
        } else {
            alert('Error: ' + error.message);
        }
    }
}

// Logout function
async function logout() {
    try {
        // Call logout endpoint
        const response = await fetch('/api/accounts/logout', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        const result = await response.json();

        if (result.success) {
            // Clear session storage
            sessionStorage.removeItem('user');
            sessionStorage.removeItem('isLoggedIn');
            
            // Also clear localStorage for menu bar compatibility
            localStorage.removeItem('loggedInUser');
            
            alert('Logout successful!');
            window.location.href = '/customer/pages/access/login.html';
        } else {
            throw new Error(result.error || 'Logout failed');
        }

    } catch (error) {
        console.error('Error:', error);
        alert('Error: ' + error.message);
    }
}

// Check if user is logged in
function isLoggedIn() {
    return sessionStorage.getItem('isLoggedIn') === 'true';
}

// Get current user data
function getCurrentUser() {
    const userData = sessionStorage.getItem('user');
    return userData ? JSON.parse(userData) : null;
}

// Get user messages
async function getUserMessages(email) {
    try {
        const response = await fetch(`/api/accounts/messages?email=${encodeURIComponent(email)}`);
        const result = await response.json();
        return result;
    } catch (error) {
        console.error('Error fetching user messages:', error);
        return { success: false, error: 'Failed to fetch messages' };
    }
}

// Payment validation function
async function validatePaymentInfo(paymentInfo) {
    try {
        const response = await fetch('/api/payment/validate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ paymentInfo })
        });

        const result = await response.json();
        return result;
    } catch (error) {
        console.error('Error validating payment:', error);
        return {
            success: false,
            message: 'Error validating payment information'
        };
    }
}

// Payment processing function
async function processPayment(paymentInfo) {
    try {
        const response = await fetch('/api/payment/process', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ paymentInfo })
        });

        const result = await response.json();
        return result;
    } catch (error) {
        console.error('Error processing payment:', error);
        return {
            success: false,
            message: 'Error processing payment'
        };
    }
}

// Setup payment validation listeners
function setupPaymentValidation() {
    const cardNumberField = document.getElementById('cardNumber');
    const expiryField = document.getElementById('expiry');
    const cvvField = document.getElementById('cvv');
    const nameOnCardField = document.getElementById('nameOnCard');
    
    if (cardNumberField && expiryField && cvvField && nameOnCardField) {
        // Add input event listeners for real-time validation
        [cardNumberField, expiryField, cvvField, nameOnCardField].forEach(field => {
            field.addEventListener('blur', async () => {
                const paymentInfo = {
                    cardNumber: cardNumberField.value.trim(),
                    expiry: expiryField.value.trim(),
                    cvv: cvvField.value.trim(),
                    nameOnCard: nameOnCardField.value.trim()
                };
                
                // Only validate if all fields have some content
                if (paymentInfo.cardNumber && paymentInfo.expiry && paymentInfo.cvv && paymentInfo.nameOnCard) {
                    const validation = await validatePaymentInfo(paymentInfo);
                    
                    // Show validation result
                    const validationMessage = document.getElementById('payment-validation-message');
                    if (validationMessage) {
                        validationMessage.textContent = validation.message;
                        validationMessage.className = validation.success ? 'success-message' : 'error-message';
                        validationMessage.style.display = 'block';
                    }
                }
            });
        });
    }
}

// Setup form listeners
document.addEventListener('DOMContentLoaded', function() {
    // Setup signup form
    const signupForm = document.getElementById('signup-form');
    if (signupForm) {
        signupForm.addEventListener('submit', submitSignupForm);
    }
    
    // Setup login form
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', submitLoginForm);
    }
    
    // Setup account page functionality
    setupAccountPage();
});

// Setup account page functionality
function setupAccountPage() {
    // Check if we're on the account page
    const dashboardGreeting = document.getElementById('dashboard-greeting');
    const logoutBtn = document.getElementById('logout-btn');
    const userInfo = document.getElementById('user-info');
    
    if (dashboardGreeting && logoutBtn) {
        // Check if user is logged in
        if (!isLoggedIn()) {
            // Redirect to login page if not logged in
            window.location.href = '/customer/pages/access/login.html';
            return;
        }
        
        // Get user data
        const user = getCurrentUser();
        if (user) {
            // Display user information
            dashboardGreeting.textContent = `Welcome back, ${user.firstName}!`;
            
            // Show user info section
            if (userInfo) {
                document.getElementById('user-name').textContent = `${user.firstName} ${user.lastName}`;
                document.getElementById('user-email').textContent = user.email;
                userInfo.style.display = 'block';
            }
            
            // Setup logout button
            logoutBtn.addEventListener('click', logout);
            
            // Check for unread messages and update inbox icon
            updateInboxIcon(user.email);
            
            // Refresh inbox icon when page becomes visible (in case user read messages in another tab)
            document.addEventListener('visibilitychange', () => {
                if (!document.hidden) {
                    updateInboxIcon(user.email);
                }
            });
        } else {
            // No user data, redirect to login
            window.location.href = '/customer/pages/access/login.html';
        }
    }
    
    // Setup payment validation for any page with payment fields
    setupPaymentValidation();
}

// Update inbox icon based on unread messages
async function updateInboxIcon(userEmail) {
    try {
        const response = await fetch(`/api/accounts/messages/${encodeURIComponent(userEmail)}/unread-count`);
        const result = await response.json();
        
        if (result.success) {
            const inboxIcon = document.getElementById('inbox-icon');
            const messagesBox = document.querySelector('a[href="/customer/pages/account/messages.html"]');
            
            if (inboxIcon) {
                if (result.count > 0) {
                    // Show inbox with red dot for unread messages
                    inboxIcon.src = '/assets/icons/inbox-full-red-dot.png';
                    inboxIcon.alt = `Inbox with ${result.count} unread messages`;
                    
                    // Add notification indicator to the messages box
                    if (messagesBox) {
                        messagesBox.classList.add('has-notifications');
                        
                        // Add or update notification badge
                        let badge = messagesBox.querySelector('.notification-badge');
                        if (!badge) {
                            badge = document.createElement('span');
                            badge.className = 'notification-badge';
                            messagesBox.appendChild(badge);
                        }
                        badge.textContent = result.count > 99 ? '99+' : result.count;
                    }
                } else {
                    // Show regular inbox for no unread messages
                    inboxIcon.src = '/assets/icons/inbox.svg';
                    inboxIcon.alt = 'Inbox Icon';
                    
                    // Remove notification indicator
                    if (messagesBox) {
                        messagesBox.classList.remove('has-notifications');
                        const badge = messagesBox.querySelector('.notification-badge');
                        if (badge) {
                            badge.remove();
                        }
                    }
                }
            }
        }
    } catch (error) {
        console.error('Error checking unread messages:', error);
        // Fallback to regular inbox icon on error
        const inboxIcon = document.getElementById('inbox-icon');
        if (inboxIcon) {
            inboxIcon.src = '/assets/icons/inbox.svg';
            inboxIcon.alt = 'Inbox Icon';
        }
    }
}
