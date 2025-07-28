let selectedColor = '#000000';
let isEditMode = false;
let originalSku = null;

const form = document.getElementById('new-item-form');
const colorInput = document.getElementById('item-color');
const colorPreview = document.getElementById('color-preview');

// Collect form data
// Description: Collects all form data
// Inputs: None
// Outputs: Form data object
function getFormData() {
    const title = document.getElementById('item-title').value.trim();
    const brand = document.getElementById('item-brand').value;
    const category = document.getElementById('item-category').value;
    const price = parseFloat(document.getElementById('item-price').value);
    const description = document.getElementById('item-description').value.trim();
    const demographic = document.getElementById('item-demographic').value;
    const sizesQuantity = {};
    const sizeInputs = document.querySelectorAll('.size-input');
    const qtyInputs = document.querySelectorAll('.qty-input');
    const images = [];

    // Only sizes and quantities that are filled out
    for (let i = 0; i < sizeInputs.length; i++) {
        const size = sizeInputs[i].value.trim();
        const qty = parseInt(qtyInputs[i].value);
        if (size && qty > 0) {
            sizesQuantity[size] = qty;
        }
    }

    // Only images that are filled out
    const imageInputs = document.querySelectorAll('.image-file-input');
    for (let i = 0; i < imageInputs.length; i++) {
        const file = imageInputs[i].files[0];
        if (file) {
            images.push(file.name);
        }
    }

    return {
        ProductName: title,
        Brand: brand,
        Demographic: demographic,
        Category: category,
        Price: price,
        Color: document.getElementById('item-color').value || selectedColor,
        Description: description,
        SizesQuantity: sizesQuantity,
        Images: images
    };
}

// Load edit data
// Description: Loads the item data from the server API
// Inputs: SKU
// Outputs: Item data
function loadEditData(editSku) {
    fetch(`/api/items/${editSku}`)
        .then(res => {
            if (!res.ok) {
                throw new Error(`HTTP error! status: ${res.status}`);
            }
            return res.json();
        })
        .then(itemData => {
            if (itemData) {
                isEditMode = true;
                originalSku = itemData.SKU;

                console.log('Item loaded from server:', itemData);
                fillFormFields(itemData);
                
                // Update page title and form header for edit mode
                updateFormForEditMode();
            } else {
                throw new Error('Item not found');
            }
        })
        .catch(error => {
            console.error('Error loading item:', error);
            alert('Error loading item: ' + error.message);
        });
}

// Fill in form fields
// Description: Populates the form fields with the item data
// Inputs: Item data
// Outputs: Populated form fields
function fillFormFields(formData) {
    document.getElementById('item-title').value = formData.ProductName || '';           // Product name
    document.getElementById('item-brand').value = formData.Brand || '';                 // Brand
    document.getElementById('item-category').value = formData.Category || '';           // Category
    document.getElementById('item-price').value = formData.Price || '';                 // Price
    document.getElementById('item-description').value = formData.Description || '';     // Description

    if (formData.Demographic) {
        const demographicSelect = document.getElementById('item-demographic');
        if (demographicSelect) {
            demographicSelect.value = formData.Demographic;
        }
    }

    if (formData.Color) {
        selectedColor = formData.Color;
        if (colorInput) colorInput.value = selectedColor;
        if (colorPreview) colorPreview.style.background = selectedColor;
    }

    const sizeInputs = document.querySelectorAll('.size-input');
    const qtyInputs = document.querySelectorAll('.qty-input');

    if (formData.SizesQuantity) {
        const sizeEntries = Object.entries(formData.SizesQuantity);
        for (let i = 0; i < sizeEntries.length && i < sizeInputs.length; i++) {
            const [size, qty] = sizeEntries[i];
            sizeInputs[i].value = size;
            qtyInputs[i].value = qty;
        }
    }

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
        if (!formData.ProductName) {
            throw new Error('Product name is required');
        }
        if (!formData.Brand) {
            throw new Error('Brand is required');
        }
        if (!formData.Category) {
            throw new Error('Category is required');
        }
        if (!formData.Price || formData.Price <= 0) {
            throw new Error('Price must be greater than 0');
        }
        if (!formData.Description) {
            throw new Error('Description is required');
        }
        if (!formData.Demographic) {
            throw new Error('Demographic is required');
        }
        if (!formData.Color) {
            throw new Error('Color is required');
        }

        console.log('Sending form data to server...');

        // Determine if this is a create or update operation
        const isUpdate = isEditMode && originalSku;
        const url = isUpdate ? `/api/items/${originalSku}` : '/api/items';
        const method = isUpdate ? 'PUT' : 'POST';

        // Send JSON data to server (See server.js file)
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
            window.location.href = '/pages/admin/pages/catalog.html';
        } else {
            throw new Error(result.error || `Failed to ${isUpdate ? 'update' : 'create'} item`);
        }

    } catch (err) {
        console.error('Error:', err);
        alert('Error: ' + err.message);
        window.location.href = '/pages/admin/pages/catalog.html';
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
        formTitle.textContent = 'Edit Item';
    }
    
    if (submitButton) {
        submitButton.textContent = 'Update';
    }
}

// Update color preview
// Description: Updates the color preview box with the selected color
// Inputs: colorValue (string) - The CSS color value to display
// Outputs: None
function updateColorPreview(colorValue) {
    if (!colorPreview) return;

    if (colorValue) {
        selectedColor = colorValue;
        colorPreview.style.background = colorValue;
    } else {
        colorPreview.style.background = 'rgb(255, 255, 255)';
    }
}

// Setup color dropdown
// Description: Sets up the color dropdown
// Inputs: None
// Outputs: None
function setupColorDropdown() {
    if (!colorInput || !colorPreview) return;

    colorInput.addEventListener('change', function (event) {
        updateColorPreview(event.target.value);
    });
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

// Check edit mode
// Description: Checks if the edit mode is enabled. If it is, it loads the item data from the JSON file.
// Inputs: None
// Outputs: None
function checkEditMode() {
    const urlParams = new URLSearchParams(window.location.search);
    const editSku = urlParams.get('edit');

    if (editSku) {
        loadEditData(editSku);
        console.log('Edit mode: Enabled');
    } else {
        console.log('Edit mode: Disabled');
    }
}

// DOMContentLoaded
// Description: Sets up the view item form
// Inputs: None
// Outputs: None
document.addEventListener('DOMContentLoaded', function () {
    console.log('Setting up the view item form...');

    setupColorDropdown();
    setupForm();
    checkEditMode();

    console.log('View item form setup complete');
});
