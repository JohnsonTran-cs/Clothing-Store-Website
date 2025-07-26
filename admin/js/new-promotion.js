// DOM elements
const form = document.getElementById('new-promotion-form');
const promoType = document.getElementById('promo-type');
const fieldCategory = document.getElementById('field-category');
const fieldBrand = document.getElementById('field-brand');
const fieldItem = document.getElementById('field-item');

// PARSE PROMOTION ID
// Description:   Parse promotion ID string into array of numbers
// Inputs:        id (string) - Promotion ID to parse
// Outputs:       Array of numbers or null if invalid format
// Side effects:  None
function parseId(id) {
    if (!id) return null;
    const m = id.match(/^PRM-(\d{5})-(\d{5})-(\d{5})$/);
    if (!m) return null;
    return m.slice(1).map(Number);
}

// FORMAT PROMOTION ID
// Description:   Format array of numbers into promotion ID string
// Inputs:        a, b, c (numbers) - Three numbers to format
// Outputs:       Formatted promotion ID string
// Side effects:  None
function formatId(a, b, c) {
    return `PRM-${a.toString().padStart(5, '0')}-${b.toString().padStart(5, '0')}-${c.toString().padStart(5, '0')}`;
}

// GENERATE PROMOTION ID
// Description:   Generate a unique promotion ID that doesn't conflict with existing ones
// Inputs:        allPromos (array) - Array of existing promotions
// Outputs:       Unique promotion ID string
// Side effects:  None
function generatePromotionId(allPromos) {
    // Collect all used ids as numbers
    const used = new Set();
    allPromos.forEach(p => {
        const parsed = parseId(p.promotionId);
        if (parsed) used.add(parsed.join('-'));
    });
    
    // Find the lowest available id
    let found = false, promotionId = '';
    for (let a = 0; a < 100000 && !found; ++a) {
        for (let b = 0; b < 100000 && !found; ++b) {
            for (let c = 0; c < 100000 && !found; ++c) {
                const key = [a, b, c].join('-');
                if (!used.has(key)) {
                    promotionId = formatId(a, b, c);
                    found = true;
                }
            }
        }
    }
    
    return promotionId;
}

// UPDATE FIELDS VISIBILITY
// Description:   Update the visibility of target fields based on promotion type
// Inputs:        None
// Outputs:       None
// Side effects:  Shows/hides form fields based on promotion type selection
function updateFieldsVisibility() {
    fieldCategory.style.display = 'none';
    fieldBrand.style.display = 'none';
    fieldItem.style.display = 'none';
    
    if (promoType.value === 'category') {
        fieldCategory.style.display = '';
    } else if (promoType.value === 'brand') {
        fieldBrand.style.display = '';
    } else if (promoType.value === 'item') {
        fieldItem.style.display = '';
    }
}

// GET TARGET VALUE
// Description:   Get the target value based on promotion type and form data
// Inputs:        None
// Outputs:       Target value string or null
// Side effects:  None
function getTargetValue() {
    const category = document.getElementById('promo-category').value.trim();
    const brand = document.getElementById('promo-brand').value.trim();
    const item = document.getElementById('promo-item').value.trim();
    
    if (promoType.value === 'category') return category || null;
    else if (promoType.value === 'brand') return brand || null;
    else if (promoType.value === 'item') return item || null;
    
    // If promoType is 'all', target remains null
    return null;
}

// SUBMIT FORM
// Description:   Handle form submission for creating new promotions
// Inputs:        e (Event) - Form submit event
// Outputs:       None
// Side effects:  Submits promotion data to backend and redirects on success
async function submitForm(e) {
    e.preventDefault();
    
    const name = document.getElementById('promo-name').value.trim();
    const start = document.getElementById('promo-start').value;
    const end = document.getElementById('promo-end').value;
    const startTime = document.getElementById('promo-start-time').value;
    const endTime = document.getElementById('promo-end-time').value;
    const rate = parseFloat(document.getElementById('promo-rate').value);
    const target = getTargetValue();

    // Fetch all existing promotions to find the lowest available promotionId
    let allPromos = [];
    try {
        const res = await fetch('/data/promotions/promotions.json');
        allPromos = await res.json();
    } catch (error) {
        console.error('Error loading existing promotions:', error);
    }
    
    const promotionId = generatePromotionId(allPromos);
    
    const promo = {
        promotionId,
        name: name || undefined,
        type: promoType.value,
        start,
        startTime,
        end,
        endTime,
        rate,
        target
    };
    
    // POST to backend
    try {
        const response = await fetch('/api/promotions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(promo)
        });
        
        if (!response.ok) throw new Error('Failed to add promotion');
        
        window.location.href = 'promotions.html';
    } catch (err) {
        alert('Error: ' + err.message);
    }
}

// SETUP FORM
// Description:   Setup form submission functionality
// Inputs:        None
// Outputs:       None
// Side effects:  Adds event listener to form
function setupForm() {
    if (!form) return;
    
    form.addEventListener('submit', submitForm);
}

// SETUP PROMOTION TYPE HANDLER
// Description:   Setup promotion type change handler
// Inputs:        None
// Outputs:       None
// Side effects:  Adds change event listener to promotion type select
function setupPromotionTypeHandler() {
    if (!promoType) return;
    
    promoType.addEventListener('change', updateFieldsVisibility);
}

// Event listeners
document.addEventListener('DOMContentLoaded', function () {
    setupForm();
    setupPromotionTypeHandler();
    updateFieldsVisibility(); // Initial visibility update
});