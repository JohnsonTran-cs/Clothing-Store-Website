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
            window.location.href = '/customer/access/login.html';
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
            
            window.location.href = '/customer/account/account.html';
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
            window.location.href = '/customer/access/login.html';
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
            window.location.href = '/customer/access/login.html';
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
        } else {
            // No user data, redirect to login
            window.location.href = '/customer/access/login.html';
        }
    }
}
