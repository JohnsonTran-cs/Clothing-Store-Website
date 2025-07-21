// new-item.js

document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('new-item-form');

    // Color palette logic (fixed for color picker reliability)
    const colorPalette = document.getElementById('color-palette');
    const addColorBtn = document.getElementById('add-color-btn');
    let colors = ['#000'];
    let colorIndex = 0;

    function renderColors() {
        colorPalette.querySelectorAll('.color-swatch').forEach(e => e.remove());
        const addBtn = addColorBtn;
        colors.forEach((color, idx) => {
            const swatch = document.createElement('span');
            swatch.className = 'color-swatch';
            swatch.style.background = color;
            swatch.title = color;
            swatch.addEventListener('click', function () {
                if (colors.length > 1) {
                    colors.splice(idx, 1);
                    renderColors();
                }
            });
            colorPalette.insertBefore(swatch, addBtn);
        });
    }

    addColorBtn.addEventListener('click', function () {
        // Create a hidden color input
        const colorInput = document.createElement('input');
        colorInput.type = 'color';
        colorInput.style.position = 'fixed';
        colorInput.style.left = '-9999px';
        document.body.appendChild(colorInput);

        colorInput.addEventListener('change', function (e) {
            const pickedColor = e.target.value;
            if (!colors.includes(pickedColor)) {
                colors.push(pickedColor);
                renderColors();
            }
            if (document.body.contains(colorInput)) {
                document.body.removeChild(colorInput);
            }
        });
        colorInput.addEventListener('blur', function () {
            if (document.body.contains(colorInput)) {
                document.body.removeChild(colorInput);
            }
        });
        colorInput.click();
    });

    renderColors();

    // Image selection logic
    const imageThumbnailsRow = document.getElementById('image-thumbnails-row');
    const mainImagePlaceholder = document.getElementById('main-image-placeholder');
    const mainImageTrash = document.getElementById('main-image-trash');
    let images = Array(10).fill(null); // Array of {file, url}
    let mainImageIndex = null;

    function renderThumbnails() {
        imageThumbnailsRow.innerHTML = '';
        images.forEach((img, idx) => {
            const box = document.createElement('div');
            box.className = 'image-thumbnail-box';
            box.tabIndex = 0;
            if (img && img.url) {
                const image = document.createElement('img');
                image.src = img.url;
                image.alt = `Image ${idx+1}`;
                box.appendChild(image);
            } else {
                const plus = document.createElement('span');
                plus.className = 'image-thumbnail-plus';
                plus.innerHTML = '&#43;';
                box.appendChild(plus);
            }
            box.addEventListener('click', () => {
                if (!img) {
                    // Open file input
                    const input = document.createElement('input');
                    input.type = 'file';
                    input.accept = 'image/*';
                    input.style.display = 'none';
                    input.addEventListener('change', (e) => {
                        const file = e.target.files[0];
                        if (file && file.type.startsWith('image/')) {
                            const reader = new FileReader();
                            reader.onload = function (ev) {
                                images[idx] = { file, url: ev.target.result };
                                if (mainImageIndex === null) mainImageIndex = idx;
                                renderThumbnails();
                                renderMainImage();
                            };
                            reader.readAsDataURL(file);
                        }
                    });
                    document.body.appendChild(input);
                    input.click();
                    setTimeout(() => document.body.removeChild(input), 1000);
                } else {
                    // Set as main image
                    mainImageIndex = idx;
                    renderMainImage();
                }
            });
            imageThumbnailsRow.appendChild(box);
        });
    }

    function renderMainImage() {
        mainImagePlaceholder.classList.remove('has-image');
        mainImagePlaceholder.innerHTML = '<span class="main-image-text">Image Preview</span>' +
            '<span class="main-image-trash" id="main-image-trash" title="Remove image">&#128465;</span>';
        if (mainImageIndex !== null && images[mainImageIndex]) {
            mainImagePlaceholder.classList.add('has-image');
            const img = document.createElement('img');
            img.src = images[mainImageIndex].url;
            img.alt = 'Main Image';
            mainImagePlaceholder.insertBefore(img, mainImagePlaceholder.firstChild);
        }
        // Trashcan logic
        const trash = mainImagePlaceholder.querySelector('.main-image-trash');
        trash.addEventListener('click', function () {
            if (mainImageIndex !== null) {
                images[mainImageIndex] = null;
                // Find next available image for main
                let found = false;
                for (let i = 0; i < images.length; i++) {
                    if (images[i]) {
                        mainImageIndex = i;
                        found = true;
                        break;
                    }
                }
                if (!found) mainImageIndex = null;
                renderThumbnails();
                renderMainImage();
            }
        });
    }

    renderThumbnails();
    renderMainImage();

    // Size/Quantity logic
    const sizeQtyTbody = document.getElementById('size-qty-tbody');
    const addSizeBtn = document.getElementById('add-size-btn');
    let sizeQtyRows = [];

    function renderSizeQtyRows() {
        sizeQtyTbody.innerHTML = '';
        sizeQtyRows.forEach((row, idx) => {
            const tr = document.createElement('tr');
            // Size input
            const tdSize = document.createElement('td');
            const sizeInput = document.createElement('input');
            sizeInput.type = 'text';
            sizeInput.placeholder = 'Size';
            sizeInput.value = row.size;
            sizeInput.className = 'size-input';
            sizeInput.addEventListener('input', e => {
                sizeQtyRows[idx].size = e.target.value;
            });
            tdSize.appendChild(sizeInput);
            // Quantity input
            const tdQty = document.createElement('td');
            const qtyInput = document.createElement('input');
            qtyInput.type = 'number';
            qtyInput.placeholder = 'Qty';
            qtyInput.min = '0';
            qtyInput.value = row.qty;
            qtyInput.className = 'qty-input';
            qtyInput.addEventListener('input', e => {
                sizeQtyRows[idx].qty = e.target.value;
            });
            tdQty.appendChild(qtyInput);
            // Delete button
            const tdDel = document.createElement('td');
            const delBtn = document.createElement('span');
            delBtn.className = 'delete-size-qty';
            delBtn.title = 'Delete row';
            delBtn.innerHTML = '&#128465;';
            delBtn.style.cursor = 'pointer';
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
    }

    addSizeBtn.addEventListener('click', function () {
        sizeQtyRows.push({ size: '', qty: '' });
        renderSizeQtyRows();
    });

    renderSizeQtyRows();

    form.addEventListener('submit', async function (e) {
        e.preventDefault();

        // Gather form data
        const title = document.getElementById('item-title').value.trim();
        const brand = document.getElementById('item-brand').value.trim();
        const category = document.getElementById('item-category').value.trim();
        const price = parseFloat(document.getElementById('item-price').value);
        const description = document.getElementById('item-description').value.trim();

        // Demographics
        const demoCheckboxes = document.querySelectorAll('input[name="demographic"]:checked');
        const demographic = Array.from(demoCheckboxes).map(cb => cb.value);

        // Images
        const selectedImages = images.filter(img => img !== null);

        // Colors
        const selectedColors = [...colors];

        // Sizes/Quantities
        const sizesQuantity = {};
        sizeQtyRows.forEach(row => {
            if (row.size && row.qty !== '') {
                sizesQuantity[row.size] = parseInt(row.qty, 10);
            }
        });

        // Validation
        if (!title || !brand || !category || !price || !description || demographic.length === 0) {
            alert('Please fill in all required fields and select at least one demographic.');
            return;
        }

        // Construct new item object
        const newItem = {
            ProductID: generateProductID(),
            ProductName: title,
            Brand: brand,
            Description: description,
            Category: category,
            Price: price,
            SizesQuantity: sizesQuantity,
            Images: selectedImages.map(img => img.url), // For now, just store data URLs
            Colors: selectedColors,
            Demographic: demographic
        };

        // Send to backend (assume /api/items endpoint exists)
        try {
            /*
            const response = await fetch('/api/items', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newItem)
            });
            if (!response.ok) throw new Error('Failed to add item');
            */
            // For now, just show a success message
            alert('Item added successfully! (Backend integration required)');
            form.reset();
            colors = ['#000'];
            colorIndex = 0;
            images = Array(10).fill(null);
            mainImageIndex = null;
            renderColors();
            renderThumbnails();
            renderMainImage();
            sizeQtyRows = []; // Clear size/quantity rows on successful submission
            renderSizeQtyRows();
        } catch (err) {
            alert('Error adding item: ' + err.message);
        }
    });
});

function generateProductID() {
    function randBlock() {
        return String(Math.floor(Math.random() * 100000)).padStart(5, '0');
    }
    return `${randBlock()}-${randBlock()}-${randBlock()}`;
}
