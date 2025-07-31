
// Get current user data
function getCurrentUser() {
    const userData = sessionStorage.getItem('user');
    return userData ? JSON.parse(userData) : null;
}

document.addEventListener('DOMContentLoaded', function() {
    const messagesContainer = document.getElementById('messages-container');
    if (messagesContainer) {
        loadMessages();
        setupSidebarFilter();
    }
});

async function loadMessages(filter = 'All') {
    try {
        const user = getCurrentUser();
        if (!user) {
            window.location.href = '/customer/pages/access/login.html';
            return;
        }

        const response = await fetch(`/api/accounts/messages?email=${encodeURIComponent(user.email)}`);
        const result = await response.json();

        if (result.success) {
            displayMessages(result.messages, filter);
        } else {
            console.error('Failed to load messages:', result.error);
            displayMessages([], filter);
        }
    } catch (error) {
        console.error('Error loading messages:', error);
        displayMessages([], filter);
    }
}

function displayMessages(messages, filter = 'All') {
    const container = document.getElementById('messages-container');
    if (!container) return;

    let filteredMessages = messages;
    if (filter !== 'All') {
        filteredMessages = messages.filter(message => {
            const header = message.header.toLowerCase();
            if (filter === 'Promotions') {
                return header.includes('promotion') || header.includes('offer') || header.includes('discount');
            } else if (filter === 'Orders') {
                return header.includes('order') || header.includes('shipped') || header.includes('delivered');
            } else if (filter === 'Updates') {
                return header.includes('update') || header.includes('new') || header.includes('announcement');
            } else if (filter === 'Returns') {
                return header.includes('return') || header.includes('refund');
            } else if (filter === 'Refunds') {
                return header.includes('refund') || header.includes('return');
            } else if (filter === 'Support') {
                return header.includes('support') || header.includes('help') || header.includes('assistance');
            }
            return true;
        });
    }

    if (filteredMessages.length === 0) {
        container.innerHTML = `
            <div class="no-messages">
                <p>No messages found${filter !== 'All' ? ` in ${filter}` : ''}.</p>
            </div>
        `;
        return;
    }

    filteredMessages.sort((a, b) => {
        const aDate = a.lastUpdate ? new Date(a.lastUpdate) : new Date(0);
        const bDate = b.lastUpdate ? new Date(b.lastUpdate) : new Date(0);
        return bDate - aDate;
    });

    const messagesHTML = filteredMessages.map((message, index) => {
        const linkHTML = message.linkMessage && message.link ? 
            `<a href="${message.link}" class="message-link">${message.linkMessage}</a>` : '';
        
        const readStatusHTML = message.read && message.readOn ? 
            `<div class="message-read-status">Received on ${message.readOn}</div>` : '';
        
        const markReadBtnHTML = !message.read ? 
            `<button class="mark-read-btn" onclick="markMessageAsRead('${message.id}')">Mark as Read</button>` : '';
        
        const messageClass = message.read ? 'read' : 'unread';
        
        return `
            <div class="message-item ${messageClass}" data-message-id="${message.id}" data-message-index="${index}">
                <div class="message-header">
                    <h4 class="message-title">${message.header}</h4>
                </div>
                <div class="message-actions" onclick="event.stopPropagation()">
                    <div class="button-row">
                        ${linkHTML}
                        <button class="view-btn" onclick="openMessageView('${message.id}')">View Message<img src="/assets/icons/chevron-arrow-right-dark.png" alt="View" class="chevron-icon"></button>
                    </div>
                    ${markReadBtnHTML}
                    ${readStatusHTML}
                </div>
            </div>
        `;
    }).join('');

    container.innerHTML = messagesHTML;
}

async function markMessageAsRead(messageId) {
    try {
        const user = getCurrentUser();
        if (!user) {
            window.location.href = '/customer/pages/access/login.html';
            return;
        }

        const response = await fetch(`/api/accounts/messages/${encodeURIComponent(user.email)}/read/${messageId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        const result = await response.json();

        if (result.success) {
            const messageElement = document.querySelector(`[data-message-id="${messageId}"]`);
            if (messageElement) {
                messageElement.classList.remove('unread');
                messageElement.classList.add('read');
                
                const readStatusDiv = messageElement.querySelector('.message-read-status');
                if (readStatusDiv) {
                    readStatusDiv.textContent = `Received on ${result.readOn}`;
                } else {
                    const newReadStatus = document.createElement('div');
                    newReadStatus.className = 'message-read-status';
                    newReadStatus.textContent = `Received on ${result.readOn}`;
                    messageElement.appendChild(newReadStatus);
                }
                
                const markReadBtn = messageElement.querySelector('.mark-read-btn');
                if (markReadBtn) {
                    markReadBtn.remove();
                }
            }
            
        } else {
            console.error('Failed to mark message as read:', result.error);
        }
    } catch (error) {
        console.error('Error marking message as read:', error);
    }
}

function openMessageView(messageId) {
    const user = getCurrentUser();
    if (!user) {
        window.location.href = '/customer/pages/access/login.html';
        return;
    }
    
            const url = `/customer/pages/account/view-message.html?id=${messageId}`;
    window.location.href = url;
}

function showNotification(message, type = 'info') {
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
                                
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
    `;
    document.head.appendChild(style);

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
        style.remove();
    }, 3000);
}

function setupSidebarFilter() {
    const sidebarLinks = document.querySelectorAll('.sidebar-menu a');
    
    sidebarLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            sidebarLinks.forEach(l => l.classList.remove('active'));
            
            this.classList.add('active');
            
            const filter = this.textContent.trim();
            
            loadMessages(filter);
        });
    });
} 