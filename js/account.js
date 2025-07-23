document.addEventListener('DOMContentLoaded', function () {
    const user = JSON.parse(localStorage.getItem('loggedInUser'));
    if (!user) {
        window.location.href = '/account/login.html';
        return;
    }
    // Use IDs for direct selection
    const nameField = document.getElementById('user-name');
    const emailField = document.getElementById('user-email');
    const passwordField = document.getElementById('user-password');
    if (nameField) nameField.textContent = user.firstName + ' ' + user.lastName;
    if (emailField) emailField.textContent = user.email;
    if (passwordField) passwordField.textContent = '********';
    // Set dashboard greeting if present
    const greeting = document.getElementById('dashboard-greeting');
    if (greeting && user.firstName) {
        greeting.textContent = `Welcome ${user.firstName},`;
    }

});

document.addEventListener("DOMContentLoaded", () => {
    const cardInput = document.getElementById("cardNumber");
    const expiryInput = document.getElementById("expiry");
    const cvvInput = document.getElementById("cvv");
    const nameInput = document.getElementById("nameOnCard");
  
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
});