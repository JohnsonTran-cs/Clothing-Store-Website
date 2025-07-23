// Create account

document.addEventListener('DOMContentLoaded', function () {
    const form = document.querySelector('.signup-form');

    form.addEventListener('submit', async function (e) {
        e.preventDefault();

        const inputs = form.querySelectorAll('input');
        const [firstNameInput, lastNameInput, emailInput, passwordInput] = inputs;

        const account = {
            firstName: firstNameInput.value.trim(),
            lastName: lastNameInput.value.trim(),
            email: emailInput.value.trim(),
            password: passwordInput.value, // In production, hash this!
            paymentInfo: {
                cardNumber: "",
                pin: "",
                nameOnCard: ""
            },
            shippingAddress: "",
            billingAddress: "",
            cart: [],
            orders: []
        };

        try {
            const response = await fetch('/api/signup', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(account)
            });

            if (response.ok) {
                // Optionally redirect or show success message
                alert('Account created successfully!');
                window.location.href = '/account/login.html'; // Or wherever you want
            } else {
                const error = await response.json();
                alert('Signup failed: ' + (error.message || 'Unknown error'));
            }
        } catch (err) {
            alert('Signup failed: ' + err.message);
        }
    });
});
