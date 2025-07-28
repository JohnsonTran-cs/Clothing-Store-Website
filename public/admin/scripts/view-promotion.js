let isEditMode = false;
let originalPromotionId = null;

const form = document.getElementById('new-promotion-form');
const promoType = document.getElementById('promo-type');
const fieldCategory = document.getElementById('field-category');
const fieldBrand = document.getElementById('field-brand');
const fieldItem = document.getElementById('field-item');

// Collect form data
// Description: Collects all form data
// Inputs: None
// Outputs: Form data object
function getFormData() {
    const name = document.getElementById('promo-name').value.trim();
    const type = promoType.value;
    const start = document.getElementById('promo-start').value;
    const startTime = document.getElementById('promo-start-time').value;
    const end = document.getElementById('promo-end').value;
    const endTime = document.getElementById('promo-end-time').value;
    const rate = parseFloat(document.getElementById('promo-rate').value);
    const target = getTargetValue();

    return {
        name: name,
        type: type,
        start: start,
        startTime: startTime,
        end: end,
        endTime: endTime,
        rate: rate,
        target: target
    };
}

// Load edit data
// Description: Loads the promotion data from the server API
// Inputs: promotionId
// Outputs: Promotion data
function loadEditData(editPromotionId) {
    fetch(`/api/promotions/${editPromotionId}`)
        .then(res => {
            if (!res.ok) {
                throw new Error(`HTTP error! status: ${res.status}`);
            }
            return res.json();
        })
        .then(promotionData => {
            if (promotionData) {
                isEditMode = true;
                originalPromotionId = promotionData.promotionId;

                console.log('Promotion loaded from server:', promotionData);
                fillFormFields(promotionData);
                
                // Update page title and form header for edit mode
                updateFormForEditMode();
            } else {
                throw new Error('Promotion not found');
            }
        })
        .catch(error => {
            console.error('Error loading promotion:', error);
            alert('Error loading promotion: ' + error.message);
        });
}

// Fill in form fields
// Description: Populates the form fields with the promotion data
// Inputs: Promotion data
// Outputs: Populated form fields
function fillFormFields(formData) {
    document.getElementById('promo-name').value = formData.name || '';
    promoType.value = formData.type || '';
    document.getElementById('promo-start').value = formData.start || '';
    document.getElementById('promo-start-time').value = formData.startTime || '';
    document.getElementById('promo-end').value = formData.end || '';
    document.getElementById('promo-end-time').value = formData.endTime || '';
    document.getElementById('promo-rate').value = formData.rate || '';

    // Set target value based on type
    if (formData.type === 'category') {
        document.getElementById('promo-category').value = formData.target || '';
    } else if (formData.type === 'brand') {
        document.getElementById('promo-brand').value = formData.target || '';
    } else if (formData.type === 'item') {
        document.getElementById('promo-item').value = formData.target || '';
    }

    // Update field visibility
    updateFieldsVisibility();
}

// Submit form
// Description: Submits the form
// Inputs: Event
// Outputs: None
async function submitForm(event) {
    event.preventDefault();
    console.log('Form submission started!');

    try {
        const formData = getFormData();
        console.log('Form data collected:', formData);

        // Validate form data
        if (!formData.name) {
            throw new Error('Promotion name is required');
        }
        if (!formData.type) {
            throw new Error('Promotion type is required');
        }
        if (!formData.start) {
            throw new Error('Start date is required');
        }
        if (!formData.end) {
            throw new Error('End date is required');
        }
        if (!formData.rate || formData.rate <= 0 || formData.rate > 100) {
            throw new Error('Rate must be between 0 and 100');
        }
        if (formData.type !== 'all' && !formData.target) {
            throw new Error(`Target ${formData.type} is required`);
        }

        console.log('Sending form data to server...');

        // Determine if this is a create or update operation
        const isUpdate = isEditMode && originalPromotionId;
        const url = isUpdate ? `/api/promotions/${originalPromotionId}` : '/api/promotions';
        const method = isUpdate ? 'PUT' : 'POST';

        // Send JSON data to server
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });

        // Get response from server
        const result = await response.json();

        // Check if the operation was successful
        if (result.success) {
            alert(result.message);
            window.location.href = '/admin/pages/promotions.html';
        } else {
            throw new Error(result.error || `Failed to ${isUpdate ? 'update' : 'create'} promotion`);
        }

    } catch (err) {
        console.error('Error:', err);
        alert('Error: ' + err.message);
        window.location.href = '/admin/pages/promotions.html';
    }
}

// Update form for edit mode
// Description: Updates the form title and button text for edit mode
// Inputs: None
// Outputs: None
function updateFormForEditMode() {
    const formTitle = document.getElementById('form-title');
    const submitButton = document.getElementById('submit-button');
    
    if (formTitle) {
        formTitle.textContent = 'Edit Promotion';
    }
    
    if (submitButton) {
        submitButton.textContent = 'Update';
    }
}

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

// Setup form
// Description: Sets up the form by listening for the submit event
// Inputs: None
// Outputs: None
function setupForm() {
    // Check if form exists
    if (!form) {
        console.error('No form found');
        return;
    }

    form.addEventListener('submit', submitForm);
    console.log("Listening for submit");
}

// Setup promotion type handler
// Description: Setup promotion type change handler
// Inputs: None
// Outputs: None
// Side effects: Adds change event listener to promotion type select
function setupPromotionTypeHandler() {
    if (!promoType) return;
    
    promoType.addEventListener('change', updateFieldsVisibility);
}

// Check edit mode
// Description: Checks if the edit mode is enabled. If it is, it loads the promotion data from the server.
// Inputs: None
// Outputs: None
function checkEditMode() {
    const urlParams = new URLSearchParams(window.location.search);
    const editPromotionId = urlParams.get('edit');

    if (editPromotionId) {
        loadEditData(editPromotionId);
        console.log('Edit mode: Enabled');
    } else {
        console.log('Edit mode: Disabled');
    }
}

// DOMContentLoaded
// Description: Sets up the view promotion form
// Inputs: None
// Outputs: None
document.addEventListener('DOMContentLoaded', function () {
    console.log('Setting up the view promotion form...');

    setupPromotionTypeHandler();
    setupForm();
    checkEditMode();
    updateFieldsVisibility(); // Initial visibility update

    console.log('View promotion form setup complete');
});