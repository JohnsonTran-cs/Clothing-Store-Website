document.addEventListener('DOMContentLoaded', function () {
    const form = document.querySelector('.login-form');
    const errorMsg = document.getElementById('login-error');

    form.addEventListener('submit', async function (e) {
        e.preventDefault();
        errorMsg.style.display = 'none';
        errorMsg.textContent = '';

        const inputs = form.querySelectorAll('input');
        const [emailInput, passwordInput] = inputs;
        const email = emailInput.value.trim();
        const password = passwordInput.value;

        try {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();
            if (response.ok && data.success) {
                // Store user info in localStorage
                localStorage.setItem('loggedInUser', JSON.stringify(data.user));
                // Redirect to account page (update path as needed)
                window.location.href = 'index.html';
            } else {
                errorMsg.textContent = data.message || 'Username or password is incorrect.';
                errorMsg.style.display = 'block';
            }
        } catch (err) {
            errorMsg.textContent = 'An error occurred. Please try again.';
            errorMsg.style.display = 'block';
        }
    });
});
