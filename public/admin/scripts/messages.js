// Global variables
let currentSort = { column: 'LastUpdate', asc: false };                   // Current sort configuration

// Column keys in the order of the table
const columnKeys = [
    'ID', 'Header', 'Recipient', 'Status', 'DateSent', 'DateReadReceived', 'LastUpdate'
];

// Admin Messages Page JavaScript

document.addEventListener('DOMContentLoaded', function() {
    setupTableSorting();
    loadMessages();
});

// SORT MESSAGES
// Description:   Sort messages array based on current sort configuration
// Inputs:        messages (array) - Array of message objects to sort
// Outputs:       Sorted array of messages
// Side effects:  None
function sortMessages(messages) {
    return messages.slice().sort((a, b) => {
        let aVal, bVal;
        
        switch (currentSort.column) {
            case 'ID':
                aVal = a.id;
                bVal = b.id;
                break;
            case 'Header':
                aVal = a.header;
                bVal = b.header;
                break;
            case 'Recipient':
                aVal = a.recipient === 'all' ? 'All Users' : a.recipient;
                bVal = b.recipient === 'all' ? 'All Users' : b.recipient;
                break;
            case 'Status':
                aVal = getMessageStatus(a);
                bVal = getMessageStatus(b);
                break;
            case 'DateSent':
                aVal = a.dateSent ? new Date(a.dateSent) : new Date(0);
                bVal = b.dateSent ? new Date(b.dateSent) : new Date(0);
                break;
            case 'DateReadReceived':
                aVal = a.dateReadReceived ? new Date(a.dateReadReceived) : new Date(0);
                bVal = b.dateReadReceived ? new Date(b.dateReadReceived) : new Date(0);
                break;
            case 'LastUpdate':
                aVal = a.lastUpdate ? new Date(a.lastUpdate) : new Date(0);
                bVal = b.lastUpdate ? new Date(b.lastUpdate) : new Date(0);
                break;
            default:
                aVal = a[currentSort.column];
                bVal = b[currentSort.column];
        }
        
        // Handle date comparison
        if (['DateSent', 'DateReadReceived', 'LastUpdate'].includes(currentSort.column)) {
            return currentSort.asc ? aVal - bVal : bVal - aVal;
        }
        
        // Handle string comparison
        aVal = (aVal || '').toString().toLowerCase();
        bVal = (bVal || '').toString().toLowerCase();
        
        if (aVal < bVal) return currentSort.asc ? -1 : 1;
        if (aVal > bVal) return currentSort.asc ? 1 : -1;
        return 0;
    });
}

// Load all messages
async function loadMessages() {
    try {
        const response = await fetch('/api/admin/messages');
        const result = await response.json();

        if (result.success) {
            displayMessages(result.messages);
        } else {
            console.error('Failed to load messages:', result.error);
            showNotification('Failed to load messages', 'error');
        }
    } catch (error) {
        console.error('Error loading messages:', error);
        showNotification('Error loading messages', 'error');
    }
}

// Display messages in table
function displayMessages(messages) {
    const tbody = document.getElementById('messages-tbody');
    if (!tbody) return;

    if (messages.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" style="text-align: center; padding: 2rem;">
                    No messages found.
                </td>
            </tr>
        `;
        return;
    }

    // Sort messages based on current sort configuration
    const sortedMessages = sortMessages(messages);

    const messagesHTML = sortedMessages.map(message => {
        const status = getMessageStatus(message);
        const statusColor = getStatusColor(status);
        const actions = getMessageActions(message, status);
        
        return `
            <tr>
                <td>${message.id}</td>
                <td>${message.header}</td>
                <td>${message.recipient === 'all' ? 'All Users' : message.recipient}</td>
                <td>
                    <span class="status-badge" style="background-color: ${statusColor}; color: white;">${status}</span>
                </td>
                <td>${message.dateSent || 'Not sent'}</td>
                <td>${message.dateReadReceived || 'Not read'}</td>
                <td>${message.lastUpdate || 'Never'}</td>
                <td class="actions-col">
                    ${actions}
                </td>
            </tr>
        `;
    }).join('');

    tbody.innerHTML = messagesHTML;
}

// Get message status
function getMessageStatus(message) {
    if (message.status === 'draft') {
        return 'Draft';
    } else if (message.recipient === 'all') {
        return 'Sent';
    } else {
        // Check if any user has read this message
        if (message.readCount && message.readCount > 0) {
            return 'Read';
        } else {
            return 'Received';
        }
    }
}

// Get status color based on status
function getStatusColor(status) {
    switch (status) {
        case 'Sent':
            return 'rgb(17, 28, 40)';
        case 'Read':
        case 'Received':
            return 'rgb(122, 92, 68)';
        case 'Draft':
            return 'rgb(128, 128, 128)';
        default:
            return 'rgb(128, 128, 128)';
    }
}

// Get message actions based on status
function getMessageActions(message, status) {
    if (status === 'Draft') {
        return `
            <button class="text-button" title="Edit" onclick="editMessage('${message.id}')">Edit</button>
            <button class="text-button" title="Send" onclick="sendMessage('${message.id}')">Send</button>
        `;
    } else {
        return `
            <button class="delete-button" title="Delete" onclick="deleteMessage('${message.id}')">Delete</button>
        `;
    }
}

// Edit message
function editMessage(messageId) {
    window.location.href = `/admin/view/view-message.html?id=${messageId}`;
}

// Send message
async function sendMessage(messageId) {
    try {
        const response = await fetch(`/api/admin/messages/${messageId}/send`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        const result = await response.json();

        if (result.success) {
            showNotification('Message sent successfully', 'success');
            loadMessages(); // Refresh the table
        } else {
            console.error('Failed to send message:', result.error);
            showNotification('Failed to send message', 'error');
        }
    } catch (error) {
        console.error('Error sending message:', error);
        showNotification('Error sending message', 'error');
    }
}

// Delete message
async function deleteMessage(messageId) {
    if (!confirm('Are you sure you want to delete this message? This action cannot be undone.')) {
        return;
    }

    try {
        const response = await fetch(`/api/admin/messages/${messageId}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        const result = await response.json();

        if (result.success) {
            showNotification('Message deleted successfully', 'success');
            loadMessages(); // Refresh the table
        } else {
            console.error('Failed to delete message:', result.error);
            showNotification('Failed to delete message', 'error');
        }
    } catch (error) {
        console.error('Error deleting message:', error);
        showNotification('Error deleting message', 'error');
    }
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

// SETUP TABLE SORTING
// Description:   Setup click listeners for table headers to enable sorting
// Inputs:        None
// Outputs:       None
// Side effects:  Adds click event listeners to table headers
function setupTableSorting() {
    const table = document.querySelector('.table');
    if (!table) return;

    const ths = table.querySelectorAll('thead th');
    
    // UPDATE SORT ICONS
    // Description:   Update sort icons in table headers
    // Inputs:        None
    // Outputs:       None
    // Side effects:  Updates sort icons in table headers
    function updateSortIcons() {
        ths.forEach((th, idx) => {
            // Remove any existing icon
            const icon = th.querySelector('.sort-chevron');
            if (icon) icon.remove();
            
            // Add icon if this is the sorted column
            if (idx < columnKeys.length && columnKeys[idx] === currentSort.column) {
                const img = document.createElement('img');
                img.className = 'sort-chevron';
                img.src = currentSort.asc ? '/assets/icons/chevron-arrow-up.svg' : '/assets/icons/chevron-arrow-down.svg';
                img.alt = currentSort.asc ? 'Sort ascending' : 'Sort descending';
                th.appendChild(img);
            }
        });
    }

    ths.forEach((th, idx) => {
        if (idx >= columnKeys.length) return;
        
        th.addEventListener('click', function () {
            const column = columnKeys[idx];
            if (currentSort.column === column) {
                currentSort.asc = !currentSort.asc;
            } else {
                currentSort.column = column;
                currentSort.asc = true;
            }
            updateSortIcons();
            loadMessages(); // This will reload and re-sort the messages
        });
    });

    updateSortIcons();
} 