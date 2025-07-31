// Global variables
const headerDiv = document.getElementById('admin-header');

function loadInclude(targetId, includePath) {
    fetch(includePath)
        .then(response => response.text())
        .then(data => {
            document.getElementById(targetId).innerHTML = data;
        });
}

function initializeAdminHeader() {
    if (headerDiv) {
        loadInclude('admin-header', '/admin/include/header.html');
    }
}

// Event listeners
document.addEventListener('DOMContentLoaded', initializeAdminHeader);