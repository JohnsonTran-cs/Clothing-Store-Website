// Navigation.js
// Navigation class encapsulating all navigation and filter logic

class Navigation {
    /**
     * Store category/demographic filter preferences in localStorage.
     * @param {string} category
     * @param {string} demographic
     */
    static storeFilterPreferences(category, demographic) {
        const filterPrefs = {
            category: [category],
            demographic: [demographic]
        };
        localStorage.setItem('browseFilters', JSON.stringify(filterPrefs));
    }

    /**
     * Store brand filter preferences in localStorage.
     * @param {string} brand
     */
    static storeBrandFilterPreferences(brand) {
        const filterPrefs = {
            brand: [brand]
        };
        localStorage.setItem('browseFilters', JSON.stringify(filterPrefs));
    }

    /**
     * Navigate to the browse page with stored filter preferences.
     */
    static navigateToBrowse() {
        const currentPath = window.location.pathname;
        let browsePath;
        if (currentPath.includes('/catalog/')) browsePath = 'browse.html';
        else if (currentPath.includes('/access/') || currentPath.includes('/account/') || currentPath.includes('/admin/') || currentPath.includes('/company/'))
            browsePath = '../catalog/browse.html';
        else browsePath = 'catalog/browse.html';
        window.location.href = browsePath;
    }

    /**
     * Handle click event on category or brand links.
     * @param {Event} event
     */
    static handleCategoryClick(event) {
        event.preventDefault();
        const category = event.target.getAttribute('data-category');
        const demographic = event.target.getAttribute('data-demographic');
        const brand = event.target.getAttribute('data-brand');
        if (brand) {
            Navigation.storeBrandFilterPreferences(brand);
        } else if (category && demographic) {
            Navigation.storeFilterPreferences(category, demographic);
        }
        Navigation.navigateToBrowse();
    }

    /**
     * Add click event listeners to all category and brand links.
     */
    static setupCategoryLinks() {
        const categoryLinks = document.querySelectorAll('a[data-category]');
        const brandLinks = document.querySelectorAll('a[data-brand]');
        categoryLinks.forEach(link => link.addEventListener('click', Navigation.handleCategoryClick));
        brandLinks.forEach(link => link.addEventListener('click', Navigation.handleCategoryClick));
    }

    /**
     * Initialize navigation logic on DOMContentLoaded.
     */
    static init() {
        Navigation.setupCategoryLinks();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    Navigation.init();
}); 