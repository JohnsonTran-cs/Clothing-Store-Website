
function loadMenuBar() {
    fetch('/customer/include/header.html')
        .then(response => response.text())
        .then(data => {
            document.getElementById('menu-bar').innerHTML = data;
            updateMenuBar();
            setupSearchBar();
        });
}

function loadFooter() {
    fetch('/customer/include/footer.html')
        .then(response => response.text())
        .then(data => {
            document.getElementById('footer-content').innerHTML = data;
        });
}

function logoutUser(e) {
    e.preventDefault();
    localStorage.removeItem('loggedInUser');
    window.location.reload();
}

function updateMenuBar() {

    const user = JSON.parse(localStorage.getItem('loggedInUser'));  // Get user from local storage
    const signup = document.getElementById('menu-signup-account');   // Get signup link
    const login = document.getElementById('menu-login-logout');      // Get login link

    if (signup && login) {                                          // If signup and login links exist

        const signupLink = signup.querySelector('a');
        const dropdownMenu = signup.querySelector('.dropdown-menu');

        if (user) {                                                 // If user is logged in

            signupLink.textContent = 'Account';                     // Change signup to account
            signupLink.href = '/customer/pages/account/account.html';              // Change signup link to account link
            if (dropdownMenu) dropdownMenu.style.display = '';

            const loginLink = login.querySelector('a');
            loginLink.textContent = 'Logout';                       // Change login to logout
            loginLink.href = '#';
            loginLink.onclick = logoutUser;                         // Call function to logout user

            console.log('User logged in');

        } else {                                                    // If user is not logged in

            signupLink.textContent = 'Signup';                      // Signup
            signupLink.href = '/customer/pages/access/signup.html';                // Signup link
            if (dropdownMenu) dropdownMenu.style.display = 'none';

            const loginLink = login.querySelector('a');
            loginLink.textContent = 'Login';                        // Login
            loginLink.href = '/customer/pages/access/login.html';                  // Login link
            loginLink.onclick = null;                               // Set the onclick to null so the link does not do anything

            console.log('User not logged in');

        }

    } else {                                                        // If signup and login links do not exist
        console.log('Signup and login links not found');
    }
}




document.addEventListener('DOMContentLoaded', () => {
    console.log('DOMContentLoaded');
    loadMenuBar();
    loadFooter();
});


function setupSearchBar() {
    const searchBar = document.getElementById('search-bar-container');
    const searchInput = document.getElementById('search-input');
    if (!searchBar || !searchInput) return;

    searchBar.addEventListener('click', (e) => {
        searchBar.classList.add('expanded');
        searchInput.focus();
        e.stopPropagation();
    });

    searchBar.addEventListener('click', (e) => {
        e.stopPropagation();
    });

    document.addEventListener('click', (e) => {
        if (!searchBar.contains(e.target) && searchBar.classList.contains('expanded')) {
            searchBar.classList.remove('expanded');
            searchInput.value = '';
        }
    });

    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const searchQuery = searchInput.value.trim();
            if (searchQuery) {
                window.location.href = `/customer/pages/catalog/browse.html?search=${encodeURIComponent(searchQuery)}`;
            }
            searchBar.classList.remove('expanded');
            searchInput.value = '';
        }
    });

    searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            searchBar.classList.remove('expanded');
            searchInput.value = '';
            searchInput.blur();
        }
    });
}

function setFooterFootnotes(items) {
    const footnotesList = document.getElementById('footer-footnotes');
    if (!footnotesList) return;
    footnotesList.innerHTML = '';
    items.forEach(item => {
        const li = document.createElement('li');
        li.className = 'footnotes-item';
        li.textContent = item;
        footnotesList.appendChild(li);
    });
}

                
function serverLog(message) {
    console.log(message);
}