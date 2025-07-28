// Global variables
const headerDiv = document.getElementById('admin-header');

// LOAD INCLUDE
// Description:   Load HTML content from an include file and insert it into a target element
// Inputs:        targetId (string) - ID of the target element, includePath (string) - Path to the include file
// Outputs:       None
// Side effects:  Fetches HTML content and updates the target element's innerHTML
function loadInclude(targetId, includePath) {
    fetch(includePath)
        .then(response => response.text())
        .then(data => {
            document.getElementById(targetId).innerHTML = data;
        });
}

// INITIALIZE ADMIN HEADER
// Description:   Initialize the admin header by loading the header include file
// Inputs:        None
// Outputs:       None
// Side effects:  Loads header HTML content if headerDiv exists
function initializeAdminHeader() {
    if (headerDiv) {
        loadInclude('admin-header', '/pages/admin/include/header.html');
    }
}

// Event listeners
document.addEventListener('DOMContentLoaded', initializeAdminHeader);