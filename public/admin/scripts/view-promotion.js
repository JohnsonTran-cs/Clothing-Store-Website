let isEditMode = false;
let originalPromotionId = null;

const form = document.getElementById('new-promotion-form');
const promoType = document.getElementById('promo-type');
const fieldCategory = document.getElementById('field-category');
const fieldBrand = document.getElementById('field-brand');
const fieldItem = document.getElementById('field-item');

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

function fillFormFields(formData) {
    document.getElementById('promo-name').value = formData.name || '';
    promoType.value = formData.type || '';
    document.getElementById('promo-start').value = formData.start || '';
    document.getElementById('promo-start-time').value = formData.startTime || '';
    document.getElementById('promo-end').value = formData.end || '';
    document.getElementById('promo-end-time').value = formData.endTime || '';
    document.getElementById('promo-rate').value = formData.rate || '';

    if (formData.type === 'category') {
        document.getElementById('promo-category').value = formData.target || '';
    } else if (formData.type === 'brand') {
        document.getElementById('promo-brand').value = formData.target || '';
    } else if (formData.type === 'item') {
        document.getElementById('promo-item').value = formData.target || '';
    }

    updateFieldsVisibility();
}

async function submitForm(event) {
    event.preventDefault();
    console.log('Form submission started!');

    try {
        const formData = getFormData();
        console.log('Form data collected:', formData);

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

        const isUpdate = isEditMode && originalPromotionId;
        const url = isUpdate ? `/api/promotions/${originalPromotionId}` : '/api/promotions';
        const method = isUpdate ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });

        const result = await response.json();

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

function parseId(id) {
    if (!id) return null;
    const m = id.match(/^PRM-(\d{5})-(\d{5})-(\d{5})$/);
    if (!m) return null;
    return m.slice(1).map(Number);
}

function formatId(a, b, c) {
    return `PRM-${a.toString().padStart(5, '0')}-${b.toString().padStart(5, '0')}-${c.toString().padStart(5, '0')}`;
}

function generatePromotionId(allPromos) {
    const used = new Set();
    allPromos.forEach(p => {
        const parsed = parseId(p.promotionId);
        if (parsed) used.add(parsed.join('-'));
    });
    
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

function getTargetValue() {
    const category = document.getElementById('promo-category').value.trim();
    const brand = document.getElementById('promo-brand').value.trim();
    const item = document.getElementById('promo-item').value.trim();
    
    if (promoType.value === 'category') return category || null;
    else if (promoType.value === 'brand') return brand || null;
    else if (promoType.value === 'item') return item || null;
    
    return null;
}

function setupForm() {
    if (!form) {
        console.error('No form found');
        return;
    }

    form.addEventListener('submit', submitForm);
    console.log("Listening for submit");
}

function setupPromotionTypeHandler() {
    if (!promoType) return;
    
    promoType.addEventListener('change', updateFieldsVisibility);
}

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

document.addEventListener('DOMContentLoaded', function () {
    console.log('Setting up the view promotion form...');

    setupPromotionTypeHandler();
    setupForm();
    checkEditMode();
    updateFieldsVisibility();

    console.log('View promotion form setup complete');
});