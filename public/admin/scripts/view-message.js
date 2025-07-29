// Admin View Message Page JavaScript

let currentMessageId = null;
let isEditMode = false;

document.addEventListener('DOMContentLoaded', function() {
    setupEventListeners();
    checkEditMode();
});

// Setup event listeners
function setupEventListeners() {
    // Recipient selection change
    const recipientSelect = document.getElementById('recipient');
    const customEmailField = document.getElementById('custom-email-field');
    
    recipientSelect.addEventListener('change', function() {
        if (this.value === 'custom') {
            customEmailField.style.display = 'block';
            document.getElementById('custom-email').required = true;
        } else {
            customEmailField.style.display = 'none';
            document.getElementById('custom-email').required = false;
        }
    });

    // Save as draft button
    const saveDraftBtn = document.getElementById('save-draft-btn');
    saveDraftBtn.addEventListener('click', saveAsDraft);

    // Send message button
    const sendMessageBtn = document.getElementById('send-message-btn');
    sendMessageBtn.addEventListener('click', sendMessage);
}

// Check if we're in edit mode
function checkEditMode() {
    const urlParams = new URLSearchParams(window.location.search);
    const messageId = urlParams.get('id');
    
    if (messageId) {
        isEditMode = true;
        currentMessageId = messageId;
        loadMessage(messageId);
        document.getElementById('form-title').textContent = 'Edit Message';
    }
}

// Load message for editing
async function loadMessage(messageId) {
    try {
        const response = await fetch(`/api/admin/messages/${messageId}`);
        const result = await response.json();

        if (result.success) {
            populateForm(result.message);
        } else {
            console.error('Failed to load message:', result.error);
            showNotification('Failed to load message', 'error');
        }
    } catch (error) {
        console.error('Error loading message:', error);
        showNotification('Error loading message', 'error');
    }
}

// Populate form with message data
function populateForm(message) {
    // Set recipient
    const recipientSelect = document.getElementById('recipient');
    if (message.recipient === 'all') {
        recipientSelect.value = 'all';
    } else {
        recipientSelect.value = 'custom';
        document.getElementById('custom-email').value = message.recipient;
        document.getElementById('custom-email-field').style.display = 'block';
        document.getElementById('custom-email').required = true;
    }

    // Set other fields
    document.getElementById('header').value = message.header;
    document.getElementById('body').value = message.body;
    document.getElementById('link-message').value = message.linkMessage || '';
    document.getElementById('link').value = message.link || '';

    // Trigger change event to show/hide custom email field
    recipientSelect.dispatchEvent(new Event('change'));
}

// Save as draft
async function saveAsDraft() {
    const messageData = getFormData();
    if (!messageData) return;

    messageData.status = 'draft';

    try {
        const url = isEditMode 
            ? `/api/admin/messages/${currentMessageId}`
            : '/api/admin/messages';
        
        const method = isEditMode ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(messageData)
        });

        const result = await response.json();

        if (result.success) {
            showNotification('Message saved as draft', 'success');
            if (!isEditMode) {
                // Redirect to edit mode for the new message
                window.location.href = `/admin/view/view-message.html?id=${result.messageId}`;
            }
        } else {
            console.error('Failed to save draft:', result.error);
            showNotification('Failed to save draft', 'error');
        }
    } catch (error) {
        console.error('Error saving draft:', error);
        showNotification('Error saving draft', 'error');
    }
}

// Send message
async function sendMessage() {
    const messageData = getFormData();
    if (!messageData) return;

    messageData.status = 'sent';

    try {
        const url = isEditMode 
            ? `/api/admin/messages/${currentMessageId}`
            : '/api/admin/messages';
        
        const method = isEditMode ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(messageData)
        });

        const result = await response.json();

        if (result.success) {
            showNotification('Message sent successfully', 'success');
            // Redirect back to messages list
            setTimeout(() => {
                window.location.href = '/admin/pages/messages.html';
            }, 1000);
        } else {
            console.error('Failed to send message:', result.error);
            showNotification('Failed to send message', 'error');
        }
    } catch (error) {
        console.error('Error sending message:', error);
        showNotification('Error sending message', 'error');
    }
}

// Get form data
function getFormData() {
    const recipient = document.getElementById('recipient').value;
    const customEmail = document.getElementById('custom-email').value;
    const header = document.getElementById('header').value.trim();
    const body = document.getElementById('body').value.trim();
    const linkMessage = document.getElementById('link-message').value.trim();
    const link = document.getElementById('link').value.trim();

    // Validation
    if (!recipient) {
        showNotification('Please select a recipient', 'error');
        return null;
    }

    if (recipient === 'custom' && !customEmail) {
        showNotification('Please enter an email address', 'error');
        return null;
    }

    if (!header) {
        showNotification('Please enter a message title', 'error');
        return null;
    }

    if (!body) {
        showNotification('Please enter message content', 'error');
        return null;
    }

    // Create message data
    const messageData = {
        recipient: recipient === 'custom' ? customEmail : recipient,
        header: header,
        body: body
    };

    // Add optional fields if provided
    if (linkMessage) {
        messageData.linkMessage = linkMessage;
    }
    if (link) {
        messageData.link = link;
    }

    return messageData;
}

// Show notification
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        border-radius: 0.5rem;
        color: white;
        font-weight: 500;
        z-index: 1000;
        background-color: ${type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : '#17a2b8'};
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    `;

    // Add to page
    document.body.appendChild(notification);

    // Remove after 3 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
        }
    }, 3000);
} 