// Global variables
let selectedColor = '#000000';                                            // Currently selected color
let mainImageUrl = null;                                                  // Main image URL
let mainImageFileNames = [];                                              // Array of main image file names
let imageRows = [];                                                       // Array of image row objects
let sizeQtyRows = [];                                                     // Array of size/quantity row objects
let isEditMode = false;                                                   // Whether in edit mode
let originalProductId = null;                                             // Original product ID in edit mode

// DOM elements
const form = document.getElementById('new-item-form');
const formTitle = form?.querySelector('h2');
const colorInput = document.getElementById('item-color');
const colorPicker = document.getElementById('item-color-picker');
const colorPreview = document.getElementById('color-preview');
const imageInput = document.getElementById('item-image');
const imageListContainer = document.getElementById('image-list-container');
const addImageBtn = document.getElementById('add-image-btn');
const imageCount = document.getElementById('image-count');
const imageTbody = document.getElementById('image-tbody');
const sizeQtyTbody = document.getElementById('size-qty-tbody');
const addSizeBtn = document.getElementById('add-size-btn');

// GENERATE PRODUCT ID
// Description:   Generate a unique product ID in the format XXX-XXX-XXX
// Inputs:        None
// Outputs:       Unique product ID string
// Side effects:  None
function generateProductID() {
    function randBlock() {
        return String(Math.floor(Math.random() * 100000)).padStart(5, '0');
    }
    return `${randBlock()}-${randBlock()}-${randBlock()}`;
}

// CONVERT CSS COLOR TO RGB ARRAY
// Description:   Convert CSS color string to RGB array
// Inputs:        color (string) - CSS color string
// Outputs:       RGB array [r, g, b]
// Side effects:  None
function cssColorToRgbArray(color) {
    // Create a dummy element to parse the color
    const d = document.createElement('div');
    d.style.color = color;
    document.body.appendChild(d);
    const rgb = getComputedStyle(d).color;
    document.body.removeChild(d);
    
    // rgb format: rgb(r, g, b) or rgba(r, g, b, a)
    const match = rgb.match(/\d+/g);
    if (match && match.length >= 3) {
        return [parseInt(match[0]), parseInt(match[1]), parseInt(match[2])];
    }
    return [0, 0, 0];
}

// RENDER IMAGE LIST
// Description:   Render the list of selected images with delete functionality
// Inputs:        None
// Outputs:       None
// Side effects:  Updates image list container and preview
function renderImageList() {
    if (!imageListContainer) return;
    
    if (mainImageFileNames.length === 0) {
        imageListContainer.innerHTML = '';
        const preview = document.getElementById('main-image-preview');
        if (preview) preview.style.display = 'none';
        return;
    }
    
    let html = '<table style="width: auto; border-collapse: collapse; margin-top: 10px;">';
    html += '<tr><th style="text-align:left; padding:4px 8px;">Image File</th><th></th></tr>';
    
    mainImageFileNames.forEach((name, idx) => {
        html += `<tr><td class="image-file-cell" data-idx="${idx}" style="padding:4px 8px;cursor:pointer;text-decoration:underline;color:#226080;">${name}</td><td><button type="button" class="delete-image-btn" data-idx="${idx}" style="background:#e74c3c;color:#fff;border:none;border-radius:4px;padding:4px 10px;cursor:pointer;">Delete</button></td></tr>`;
    });
    html += '</table>';
    imageListContainer.innerHTML = html;
    
    // Add event listeners for delete buttons
    imageListContainer.querySelectorAll('.delete-image-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const idx = parseInt(this.getAttribute('data-idx'));
            mainImageFileNames.splice(idx, 1);
            renderImageList();
            
            // Update preview
            if (mainImageFileNames.length > 0) {
                // Try to preview the first image if still selected in input
                const files = Array.from(imageInput.files);
                const firstIdx = files.findIndex(f => f.name === mainImageFileNames[0]);
                if (firstIdx !== -1) {
                    const reader = new FileReader();
                    reader.onload = function (ev) {
                        const preview = document.getElementById('main-image-preview');
                        if (preview) {
                            preview.src = ev.target.result;
                            preview.style.display = 'block';
                        }
                    };
                    reader.readAsDataURL(files[firstIdx]);
                }
            } else {
                const preview = document.getElementById('main-image-preview');
                if (preview) preview.style.display = 'none';
            }
        });
    });
    
    // Add event listeners for file name cells to preview image
    imageListContainer.querySelectorAll('.image-file-cell').forEach(cell => {
        cell.addEventListener('click', function() {
            const idx = parseInt(this.getAttribute('data-idx'));
            const files = Array.from(imageInput.files);
            const fileIdx = files.findIndex(f => f.name === mainImageFileNames[idx]);
            if (fileIdx !== -1) {
                const reader = new FileReader();
                reader.onload = function (ev) {
                    const preview = document.getElementById('main-image-preview');
                    if (preview) {
                        preview.src = ev.target.result;
                        preview.style.display = 'block';
                    }
                };
                reader.readAsDataURL(files[fileIdx]);
            }
        });
    });
    
    // Update preview to first image
    if (mainImageFileNames.length > 0) {
        const files = Array.from(imageInput.files);
        const firstIdx = files.findIndex(f => f.name === mainImageFileNames[0]);
        if (firstIdx !== -1) {
            const reader = new FileReader();
            reader.onload = function (ev) {
                const preview = document.getElementById('main-image-preview');
                if (preview) {
                    preview.src = ev.target.result;
                    preview.style.display = 'block';
                }
            };
            reader.readAsDataURL(files[firstIdx]);
        }
    }
}

// UPDATE IMAGE TABLE
// Description:   Update the image upload table with current image rows
// Inputs:        None
// Outputs:       None
// Side effects:  Updates image table body and controls
function updateImageTable() {
    if (!imageTbody || !imageCount || !addImageBtn) return;
    
    imageTbody.innerHTML = '';
    
    imageRows.forEach((row, idx) => {
        const tr = document.createElement('tr');
        
        // First column: file input or file name
        const tdFile = document.createElement('td');
        if (!row.file) {
            const fileInput = document.createElement('input');
            fileInput.type = 'file';
            fileInput.accept = 'image/*';
            fileInput.addEventListener('change', e => {
                const file = e.target.files[0] || null;
                if (file) {
                    imageRows[idx].file = file;
                    updateImageTable();
                    addImageBtn.disabled = false;
                }
            });
            tdFile.appendChild(fileInput);
        } else {
            tdFile.textContent = row.file.name;
        }
        
        // Second column: delete button
        const tdDelete = document.createElement('td');
        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = 'Delete';
        deleteBtn.type = 'button';
        deleteBtn.className = 'text-button delete-button';
        deleteBtn.addEventListener('click', () => {
            imageRows.splice(idx, 1);
            updateImageTable();
            addImageBtn.disabled = false;
        });
        tdDelete.appendChild(deleteBtn);
        
        tr.appendChild(tdFile);
        tr.appendChild(tdDelete);
        imageTbody.appendChild(tr);
    });
    
    imageCount.textContent = `${imageRows.length}/10`;
    
    // Disable add button if there is a row without a file selected or if 10 images
    addImageBtn.disabled = imageRows.some(row => !row.file) || imageRows.length >= 10;
}

// RENDER SIZE QUANTITY ROWS
// Description:   Render the size/quantity table with current rows
// Inputs:        None
// Outputs:       None
// Side effects:  Updates size/quantity table body and controls
function renderSizeQtyRows() {
    if (!sizeQtyTbody) return;
    
    sizeQtyTbody.innerHTML = '';
    
    sizeQtyRows.forEach((row, idx) => {
        const tr = document.createElement('tr');
        
        // Size input
        const tdSize = document.createElement('td');
        const sizeInput = document.createElement('input');
        sizeInput.type = 'text';
        sizeInput.placeholder = 'Size';
        sizeInput.value = row.size;
        sizeInput.addEventListener('input', e => {
            sizeQtyRows[idx].size = e.target.value;
        });
        tdSize.appendChild(sizeInput);
        
        // Quantity input
        const tdQty = document.createElement('td');
        const qtyInput = document.createElement('input');
        qtyInput.type = 'number';
        qtyInput.placeholder = 'Quantity';
        qtyInput.className = 'field-textbox';
        qtyInput.min = '0';
        qtyInput.value = row.qty;
        qtyInput.addEventListener('input', e => {
            sizeQtyRows[idx].qty = e.target.value;
        });
        tdQty.appendChild(qtyInput);
        
        // Delete button
        const tdDel = document.createElement('td');
        const delBtn = document.createElement('button');
        delBtn.textContent = 'Delete';
        delBtn.className = 'text-button delete-button delete-size-btn';
        delBtn.addEventListener('click', () => {
            sizeQtyRows.splice(idx, 1);
            renderSizeQtyRows();
        });
        tdDel.appendChild(delBtn);
        
        // Append to row
        tr.appendChild(tdSize);
        tr.appendChild(tdQty);
        tr.appendChild(tdDel);
        sizeQtyTbody.appendChild(tr);
    });
    
    // Update the size-count span
    const sizeCount = document.getElementById('size-count');
    if (sizeCount) sizeCount.textContent = `${sizeQtyRows.length}/10`;
    
    // Disable add size button if 10 or more rows
    if (addSizeBtn) addSizeBtn.disabled = sizeQtyRows.length >= 10;
}

// LOAD EDIT DATA
// Description:   Load item data for editing mode
// Inputs:        editProductId (string) - Product ID to edit
// Outputs:       None
// Side effects:  Populates form fields with existing item data
function loadEditData(editProductId) {
    fetch('../data/items/items.json')
        .then(res => res.json())
        .then(items => {
            const item = items.find(i => i.ProductID === editProductId);
            if (item) {
                isEditMode = true;
                originalProductId = item.ProductID;
                
                if (formTitle) formTitle.textContent = 'Edit Item';
                document.getElementById('item-title').value = item.ProductName || '';
                document.getElementById('item-brand').value = item.Brand || '';
                document.getElementById('item-category').value = item.Category || '';
                document.getElementById('item-price').value = item.Price || '';
                document.getElementById('item-description').value = item.Description || '';
                
                // Demographics
                if (Array.isArray(item.Demographic)) {
                    item.Demographic.forEach(demo => {
                        const cb = document.querySelector(`input[name='demographic'][value='${demo}']`);
                        if (cb) cb.checked = true;
                    });
                } else if (typeof item.Demographic === 'string') {
                    const cb = document.querySelector(`input[name='demographic'][value='${item.Demographic}']`);
                    if (cb) cb.checked = true;
                }
                
                // Color
                if (item.Color) {
                    selectedColor = item.Color;
                    if (colorInput) colorInput.value = selectedColor;
                    if (colorPicker) colorPicker.value = selectedColor;
                    if (colorPreview) colorPreview.style.background = selectedColor;
                }
                
                // Main image (if present)
                if (item.Image) {
                    mainImageUrl = item.Image;
                    const preview = document.getElementById('main-image-preview');
                    if (preview && mainImageUrl) {
                        preview.src = mainImageUrl;
                        preview.style.display = 'block';
                    }
                }
                
                // Sizes/Quantities
                sizeQtyRows = [];
                if (item.SizesQuantity) {
                    for (const [size, qty] of Object.entries(item.SizesQuantity)) {
                        sizeQtyRows.push({ size, qty });
                    }
                }
                renderSizeQtyRows();
            }
        });
}

// SUBMIT FORM
// Description:   Handle form submission for creating or updating items
// Inputs:        e (Event) - Form submit event
// Outputs:       None
// Side effects:  Submits item data to backend and resets form
async function submitForm(e) {
    e.preventDefault();
    
    const title = document.getElementById('item-title').value.trim();
    const brand = document.getElementById('item-brand').value.trim();
    const category = document.getElementById('item-category').value.trim();
    const price = parseFloat(document.getElementById('item-price').value);
    const description = document.getElementById('item-description').value.trim();
    
    // Demographic (single select)
    const demographic = document.getElementById('item-demographic').value;
    
    // Sizes/Quantities
    const sizesQuantity = {};
    sizeQtyRows.forEach(row => {
        if (row.size && row.qty !== '') {
            sizesQuantity[row.size] = parseInt(row.qty, 10);
        }
    });
    
    // Images: collect file names from imageRows
    const images = imageRows.filter(row => row.file).map(row => row.file.name);
    
    // Construct item object
    const itemData = {
        ProductID: isEditMode ? originalProductId : generateProductID(),
        ProductName: title,
        Brand: brand,
        Description: description,
        Category: category,
        Price: price,
        SizesQuantity: sizesQuantity,
        Images: images,
        Demographic: demographic, // Now a string
        Color: cssColorToRgbArray(selectedColor)
    };
    
    console.log('Submitting itemData:', itemData);
    
    try {
        if (isEditMode) {
            // Update existing item
            const response = await fetch(`${window.location.origin}/api/items/${encodeURIComponent(originalProductId)}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(itemData)
            });
            const respText = await response.text();
            console.log('PUT response status:', response.status, 'body:', respText);
            if (!response.ok) throw new Error('Failed to update item');
            alert('Item updated successfully!');
        } else {
            // Add new item
            const response = await fetch(`${window.location.origin}/api/items`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(itemData)
            });
            const respText = await response.text();
            console.log('POST response status:', response.status, 'body:', respText);
            if (!response.ok) throw new Error('Failed to add item');
            alert('Item added successfully!');
        }
        
        // Reset form
        form.reset();
        selectedColor = '#000000';
        if (colorInput) colorInput.value = selectedColor;
        if (colorPicker) colorPicker.value = selectedColor;
        if (colorPreview) colorPreview.style.background = selectedColor;
        mainImageUrl = null;
        const preview = document.getElementById('main-image-preview');
        if (preview) preview.style.display = 'none';
        sizeQtyRows = [];
        renderSizeQtyRows();
        
    } catch (err) {
        console.error('Error submitting item:', err);
        alert('Error: ' + err.message);
    }
}

// SETUP COLOR PICKER
// Description:   Setup color picker functionality
// Inputs:        None
// Outputs:       None
// Side effects:  Adds event listeners to color picker elements
function setupColorPicker() {
    if (!colorInput || !colorPicker || !colorPreview) return;
    
    // Set initial values
    colorPicker.value = selectedColor;
    colorPreview.style.background = selectedColor;

    // When color is selected from dropdown, update preview
    colorInput.addEventListener('change', function (e) {
        const val = e.target.value;
        if (val && val !== 'Other') {
            selectedColor = val;
            colorPreview.style.background = val;
        } else if (val === 'Other') {
            colorPicker.click();
        } else {
            colorPreview.style.background = '#fff';
        }
    });

    // When color preview is clicked and 'Other' is selected, open the hidden color picker
    colorPreview.addEventListener('click', function () {
        if (colorInput.value === 'Other') {
            colorPicker.click();
        }
    });

    // When color picker changes, update preview and set select to 'Other'
    colorPicker.addEventListener('input', function (e) {
        selectedColor = e.target.value;
        colorPreview.style.background = selectedColor;
        colorInput.value = 'Other';
    });
}

// SETUP IMAGE UPLOAD
// Description:   Setup image upload functionality
// Inputs:        None
// Outputs:       None
// Side effects:  Adds event listeners to image upload elements
function setupImageUpload() {
    if (!imageInput) return;
    
    imageInput.addEventListener('change', function (e) {
        const files = Array.from(e.target.files);
        mainImageFileNames = files.filter(file => file.type.startsWith('image/')).map(file => file.name);
        renderImageList();
    });
}

// SETUP IMAGE TABLE
// Description:   Setup image table functionality
// Inputs:        None
// Outputs:       None
// Side effects:  Adds event listeners to image table elements
function setupImageTable() {
    if (!addImageBtn) return;
    
    addImageBtn.addEventListener('click', function () {
        if (imageRows.length < 10 && !imageRows.some(row => !row.file)) {
            imageRows.push({ file: null });
            updateImageTable();
            addImageBtn.disabled = true;
        }
    });
    
    updateImageTable();
}

// SETUP SIZE QUANTITY TABLE
// Description:   Setup size/quantity table functionality
// Inputs:        None
// Outputs:       None
// Side effects:  Adds event listeners to size/quantity table elements
function setupSizeQuantityTable() {
    if (!addSizeBtn) return;
    
    addSizeBtn.addEventListener('click', function () {
        if (sizeQtyRows.length < 10) {
            sizeQtyRows.push({ size: '', qty: '' });
            renderSizeQtyRows();
        }
    });
    
    renderSizeQtyRows();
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

// CHECK EDIT MODE
// Description:   Check if page is in edit mode and load data if needed
// Inputs:        None
// Outputs:       None
// Side effects:  Loads edit data if in edit mode
function checkEditMode() {
    const urlParams = new URLSearchParams(window.location.search);
    const editProductId = urlParams.get('edit');
    
    if (editProductId) {
        loadEditData(editProductId);
    }
}

// Event listeners
document.addEventListener('DOMContentLoaded', function () {
    setupColorPicker();
    setupImageUpload();
    setupImageTable();
    setupSizeQuantityTable();
    setupForm();
    checkEditMode();
});
