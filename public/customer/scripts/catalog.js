 
document.addEventListener('DOMContentLoaded', function() {
    // Check if we're on the browse page and apply stored filters
    if (typeof applyStoredFilters === 'function') {
        applyStoredFilters();
    }
});

// Catalog object to handle category clicks from catalog pages
const Catalog = {
    handleCategoryClick: function(event) {
        event.preventDefault();
        
        const link = event.target;
        const category = link.getAttribute('data-category');
        const demographic = link.getAttribute('data-demographic');
        const brand = link.getAttribute('data-brand');
        
        if (category && demographic) {
            // For category + demographic navigation (women.html, kids.html)
            navigateWithCategoryAndDemographic(category, demographic);
        } else if (brand) {
            // For brand navigation (brands.html)
            navigateWithBrand(brand);
        }
    }
}; 