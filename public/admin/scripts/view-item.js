let selectedColor = '#000000';
let isEditMode = false;
let originalSku = null;

const form = document.getElementById('new-item-form');
const colorInput = document.getElementById('item-color');
const colorPreview = document.getElementById('color-preview');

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

    for (let i = 0; i < sizeInputs.length; i++) {
        const size = sizeInputs[i].value.trim();
        const qty = parseInt(qtyInputs[i].value);
        if (size && qty > 0) {
            sizesQuantity[size] = qty;
        }
    }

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

function fillFormFields(formData) {
    document.getElementById('item-title').value = formData.ProductName || '';
    document.getElementById('item-brand').value = formData.Brand || '';
    document.getElementById('item-category').value = formData.Category || '';
    document.getElementById('item-price').value = formData.Price || '';
    document.getElementById('item-description').value = formData.Description || '';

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



async function submitForm(event) {
    event.preventDefault();
    console.log('Form submission started!');

    try {
        const formData = getFormData();
        console.log('Form data collected:', formData);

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

        const isUpdate = isEditMode && originalSku;
        const url = isUpdate ? `/api/items/${originalSku}` : '/api/items';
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
            window.location.href = '/admin/pages/catalog.html';
        } else {
            throw new Error(result.error || `Failed to ${isUpdate ? 'update' : 'create'} item`);
        }

    } catch (err) {
        console.error('Error:', err);
        alert('Error: ' + err.message);
        window.location.href = '/admin/pages/catalog.html';
    }
}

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

function updateColorPreview(colorValue) {
    if (!colorPreview) return;

    if (colorValue) {
        selectedColor = colorValue;
        colorPreview.style.background = colorValue;
    } else {
        colorPreview.style.background = 'rgb(255, 255, 255)';
    }
}

function setupColorDropdown() {
    if (!colorInput || !colorPreview) return;

    colorInput.addEventListener('change', function (event) {
        updateColorPreview(event.target.value);
    });
}

function setupForm() {
    if (!form) {
        console.error('No form found');
        return;
    }

    form.addEventListener('submit', submitForm);
    console.log("Listening for submit");
}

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
                
document.addEventListener('DOMContentLoaded', function () {
    console.log('Setting up the view item form...');

    setupColorDropdown();
    setupForm();
    checkEditMode();

    console.log('View item form setup complete');
});
