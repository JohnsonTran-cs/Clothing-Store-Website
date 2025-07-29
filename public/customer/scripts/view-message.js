// View Message Page JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Get message data from URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const messageId = urlParams.get('id');
    const userEmail = getCurrentUser()?.email;

    if (!userEmail || messageId === null) {
        // Redirect without alert
        window.location.href = '/customer/account/messages.html';
        return;
    }

    // Load the specific message
    loadMessage(userEmail, messageId);

    // Setup event listeners
    setupEventListeners();
});

async function loadMessage(userEmail, messageId) {
    try {
        const response = await fetch(`/api/accounts/messages?email=${encodeURIComponent(userEmail)}`);
        const result = await response.json();

        if (!result.success) {
            throw new Error('Failed to load messages');
        }

        const messages = result.messages;
        const message = messages.find(msg => msg.id === messageId);
        
        if (!message) {
            throw new Error('Message not found');
        }

        displayMessage(message, messageId);

    } catch (error) {
        console.error('Error loading message:', error);
        // Redirect without alert
        window.location.href = '/customer/account/messages.html';
    }
}

function displayMessage(message, messageId) {
    // Set the page title
    document.title = `The Clothing Store - ${message.header}`;

    // Display message title
    const titleElement = document.getElementById('message-title');
    titleElement.textContent = message.header;

    // Display message body
    const bodyElement = document.getElementById('message-body');
    bodyElement.textContent = message.body;

    // Setup action buttons
    setupActionButtons(message, messageId);
    
    // Show read status if message is already read
    if (message.read && message.readOn) {
        const readStatus = document.getElementById('read-status');
        readStatus.textContent = `Read on ${message.readOn}`;
        readStatus.style.display = 'block';
    }
}

function setupActionButtons(message, messageId) {
    const markReadBtn = document.getElementById('mark-read-btn');
    const actionBtn = document.getElementById('action-btn');

    // Show "Mark as Read" button if message is unread
    if (!message.read) {
        markReadBtn.style.display = 'inline-block';
        markReadBtn.onclick = () => markMessageAsRead(messageId);
    }

    // Show action button if message has a link
    if (message.linkMessage && message.link) {
        actionBtn.style.display = 'inline-block';
        actionBtn.textContent = message.linkMessage;
        actionBtn.onclick = () => handleActionClick(message.link);
    }
}

async function markMessageAsRead(messageId) {
    const userEmail = getCurrentUser()?.email;
    if (!userEmail) return;

    try {
        const response = await fetch(`/api/accounts/messages/${encodeURIComponent(userEmail)}/read/${messageId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        const result = await response.json();

        if (result.success) {
            // Hide the mark as read button
            const markReadBtn = document.getElementById('mark-read-btn');
            markReadBtn.style.display = 'none';
            
            // Show read status text
            const readStatus = document.getElementById('read-status');
            readStatus.textContent = `Read on ${result.readOn}`;
            readStatus.style.display = 'block';
            
            // Removed showNotification call - no sliding notification
        } else {
            throw new Error(result.error || 'Failed to mark message as read');
        }

    } catch (error) {
        console.error('Error marking message as read:', error);
        // Removed showNotification call for error case too
    }
}

function handleActionClick(link) {
    // Handle internal links
    if (link.startsWith('/')) {
        window.location.href = link;
    } else {
        // Handle external links
        window.open(link, '_blank');
    }
}

function setupEventListeners() {
    // Back button
    const backBtn = document.getElementById('back-btn');
    backBtn.addEventListener('click', () => {
        window.location.href = '/customer/account/messages.html';
    });

    // Keyboard shortcut for back button (Escape key)
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            window.location.href = '/customer/account/messages.html';
        }
    });
}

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
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 1000;
        background-color: ${type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : '#007bff'};
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        animation: slideIn 0.3s ease;
    `;

    // Add animation styles
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
    `;
    document.head.appendChild(style);

    // Add to page
    document.body.appendChild(notification);

    // Remove after 3 seconds
    setTimeout(() => {
        notification.remove();
        style.remove();
    }, 3000);
} 