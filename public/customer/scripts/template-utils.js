
async function loadHTMLTemplate(filePath) {
    try {
        const response = await fetch(filePath);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.text();
    } catch (error) {
        console.error('Error loading HTML template:', error);
        return '';
    }
}


function insertHTML(elementId, htmlContent) {
    const element = document.getElementById(elementId);
    if (element) {
        element.innerHTML = htmlContent;
    } else {
        console.warn(`Element with ID '${elementId}' not found`);
    }
}


async function loadAndInsertTemplate(filePath, elementId) {
    const htmlContent = await loadHTMLTemplate(filePath);
    insertHTML(elementId, htmlContent);
}

// Export functions for use in other scripts
window.loadHTMLTemplate = loadHTMLTemplate;
window.insertHTML = insertHTML;
window.loadAndInsertTemplate = loadAndInsertTemplate; 