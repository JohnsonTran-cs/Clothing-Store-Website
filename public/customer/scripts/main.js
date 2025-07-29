// LOAD MENU BAR
// Description:   Fetch and display the menu bar in the page that calls this function.
// Inputs:        None
// Outputs:       None
// Side effects:  Fills in menu-bar.
function loadMenuBar() {
    fetch('/assets/include/header.html')
        .then(response => response.text())
        .then(data => {
            document.getElementById('menu-bar').innerHTML = data;
            updateMenuBar();
            setupSearchBar();
        });
}



// LOAD FOOTER
// Description:   Fetch and display the footer in the page that calls this function.
// Inputs:        None
// Outputs:       None
// Side effects:  Fills in footer.
function loadFooter() {
    fetch('/assets/include/footer.html')
        .then(response => response.text())
        .then(data => {
            document.getElementById('footer-content').innerHTML = data;
        });
}



// HANDLE LOGOUT
// Description:   Log the user out.
// Inputs:        None
// Outputs:       None
// Side effects:  Remove user from local storage and reload page.
function logoutUser(e) {
    e.preventDefault();
    localStorage.removeItem('loggedInUser');
    window.location.reload();
}



// UPDATE MENU BAR
// Description:   Update menu bar links if a user logged in (Signup -> Account, Login -> Logout).
// Inputs:        None
// Outputs:       None
// Side effects:  Modifies last 2 links in menu bar.
function updateMenuBar() {

    const user = JSON.parse(localStorage.getItem('loggedInUser'));  // Get user from local storage
    const signup = document.getElementById('menu-signup-account');   // Get signup link
    const login = document.getElementById('menu-login-logout');      // Get login link

    if (signup && login) {                                          // If signup and login links exist

        const signupLink = signup.querySelector('a');
        const dropdownMenu = signup.querySelector('.dropdown-menu');

        if (user) {                                                 // If user is logged in

            signupLink.textContent = 'Account';                     // Change signup to account
            signupLink.href = '/customer/account/account.html';              // Change signup link to account link
            if (dropdownMenu) dropdownMenu.style.display = '';

            const loginLink = login.querySelector('a');
            loginLink.textContent = 'Logout';                       // Change login to logout
            loginLink.href = '#';
            loginLink.onclick = logoutUser;                         // Call function to logout user

            console.log('User logged in');

        } else {                                                    // If user is not logged in

            signupLink.textContent = 'Signup';                      // Signup
            signupLink.href = '/customer/access/signup.html';                // Signup link
            if (dropdownMenu) dropdownMenu.style.display = 'none';

            const loginLink = login.querySelector('a');
            loginLink.textContent = 'Login';                        // Login
            loginLink.href = '/customer/access/login.html';                  // Login link
            loginLink.onclick = null;                               // Set the onclick to null so the link does not do anything

            console.log('User not logged in');

        }

    } else {                                                        // If signup and login links do not exist
        console.log('Signup and login links not found');
    }
}



// MAIN
// Description:   Initialize menu bar, footer, and menu bar on page load.
// Inputs:        None
// Outputs:       None
// Side effects:  Populates menu, footer, and menu bar.
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOMContentLoaded');
    loadMenuBar();
    loadFooter();
});

// SEARCH BAR EXPAND/COLLAPSE
// Description:   Expands the search bar when the search icon is clicked, collapses when input loses focus.
function setupSearchBar() {
    const searchBar = document.getElementById('search-bar-container');
    const searchInput = document.getElementById('search-input');
    if (!searchBar || !searchInput) return;

    // Expand and focus input on search bar click
    searchBar.addEventListener('click', (e) => {
        searchBar.classList.add('expanded');
        searchInput.focus();
        e.stopPropagation();
    });

    // Prevent collapse when clicking inside search bar
    searchBar.addEventListener('click', (e) => {
        e.stopPropagation();
    });

    // Collapse when clicking outside
    document.addEventListener('click', (e) => {
        if (!searchBar.contains(e.target) && searchBar.classList.contains('expanded')) {
            searchBar.classList.remove('expanded');
            searchInput.value = '';
        }
    });

    // Handle Enter key to submit search
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const searchQuery = searchInput.value.trim();
            if (searchQuery) {
                // Navigate to browse page with search query
                window.location.href = `/customer/catalog/browse.html?search=${encodeURIComponent(searchQuery)}`;
            }
            searchBar.classList.remove('expanded');
            searchInput.value = '';
        }
    });

    // Handle Escape key to close search
    searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            searchBar.classList.remove('expanded');
            searchInput.value = '';
            searchInput.blur();
        }
    });
}

/**
 * Adds footnote items to the footer.
 * @param {string[]} items - Array of strings, each representing a footnote item.
 */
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

// SERVER LOG
// Description:   Log to server.
// Inputs:        message
// Outputs:       message
// Side effects:  Logs to server.
function serverLog(message) {
    console.log(message);
}