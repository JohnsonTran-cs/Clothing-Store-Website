
document.addEventListener('DOMContentLoaded', () => {
    showSlide(virtualSlide);
  
    // Update nav bar for login state
    const user = JSON.parse(localStorage.getItem('loggedInUser'));
    const navSignup = document.getElementById('nav-signup');
    const navLogin = document.getElementById('nav-login');
    if (navSignup && navLogin) {
      if (user) {
        // Change Signup to Account
        const signupLink = navSignup.querySelector('a');
        signupLink.textContent = 'Account';
        signupLink.href = '/account/settings.html';
        // Change Login to Logout
        const loginLink = navLogin.querySelector('a');
        loginLink.textContent = 'Logout';
        loginLink.href = '#';
        loginLink.onclick = function(e) {
          e.preventDefault();
          localStorage.removeItem('loggedInUser');
          window.location.reload();
        };
      } else {
        // Default: Signup/Login
        const signupLink = navSignup.querySelector('a');
        signupLink.textContent = 'Signup';
        signupLink.href = '/account/signup.html';
        const loginLink = navLogin.querySelector('a');
        loginLink.textContent = 'Login';
        loginLink.href = '/account/login.html';
        loginLink.onclick = null;
      }
    }
  });