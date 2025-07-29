const fs = require('fs');
const path = require('path');

class Messages {
    constructor() {
        this.accountsPath = path.join(__dirname, '../../data/accounts/accounts.json');
        this.messagesPath = path.join(__dirname, '../../data/messages/messages.json');
        this.readStatusPath = path.join(__dirname, '../../data/messages/message_read_status.json');
    }

    /**
     * Generate a unique message ID
     * @returns {string} - Unique message ID
     */
    generateMessageId() {
        const messages = this.readAllMessages();
        const existingIds = messages.map(msg => msg.id);
        let counter = 1;
        let newId = `msg_${counter.toString().padStart(3, '0')}`;
        
        while (existingIds.includes(newId)) {
            counter++;
            newId = `msg_${counter.toString().padStart(3, '0')}`;
        }
        
        return newId;
    }

    /**
     * Get all messages for a specific user
     * @param {string} email - User's email address
     * @returns {Object} - Result object with success status and messages array
     */
    getUserMessages(email) {
        try {
            const accounts = this.readAllAccounts();
            const user = accounts.find(acc => acc.email === email);
            
            if (!user) {
                return { success: false, error: "User not found" };
            }

            const allMessages = this.readAllMessages();
            const readStatus = this.readReadStatus();
            const userReadStatus = readStatus[email] || {};
            const userMessageIds = user.messageIds || [];

            // Get messages that the user has access to through their messageIds array
            const userMessages = allMessages.filter(message => 
                userMessageIds.includes(message.id)
            );

            // Add read status to each message
            const messagesWithReadStatus = userMessages.map(message => ({
                ...message,
                read: userReadStatus[message.id]?.read || false,
                readOn: userReadStatus[message.id]?.readOn || null
            }));

            return {
                success: true,
                messages: messagesWithReadStatus
            };
        } catch (error) {
            return { success: false, error: error.message || 'Failed to get messages' };
        }
    }

    /**
     * Add a new message
     * @param {Object} messageData - Message object with date, time, header, body, recipient, etc.
     * @returns {Object} - Result object with success status
     */
    addMessage(messageData, additionalUpdates = null) {
        try {
            const messages = this.readAllMessages();
            
            // Generate unique ID for the message
            const messageId = this.generateMessageId();
            
            // Create the new message with ID
            const newMessage = {
                id: messageId,
                ...messageData
            };

            // Add the message to the messages array
            messages.push(newMessage);

            // Write back to messages file
            fs.writeFileSync(this.messagesPath, JSON.stringify(messages, null, 2));

            // Only add message to user accounts if it's not a draft
            if (messageData.status !== 'draft') {
                // If recipient is "all", add message ID to all users
                if (messageData.recipient === 'all') {
                    this.addMessageToAllUsers(messageId);
                } else {
                    // Add message ID to specific user
                    this.addMessageToUser(messageData.recipient, messageId, additionalUpdates);
                }
            }

            return { success: true, message: 'Message added successfully', messageId: messageId };
        } catch (error) {
            return { success: false, error: error.message || 'Failed to add message' };
        }
    }

    /**
     * Add message ID to a specific user's message list
     * @param {string} email - User's email address
     * @param {string} messageId - Message ID to add
     * @returns {Object} - Result object with success status
     */
    addMessageToUser(email, messageId, additionalUpdates = null) {
        try {
            const accounts = this.readAllAccounts();
            const userIndex = accounts.findIndex(acc => acc.email === email);
            
            if (userIndex === -1) {
                return { success: false, error: "User not found" };
            }

            // Initialize messageIds array if it doesn't exist
            if (!accounts[userIndex].messageIds) {
                accounts[userIndex].messageIds = [];
            }

            // Add the message ID if it's not already there
            if (!accounts[userIndex].messageIds.includes(messageId)) {
                accounts[userIndex].messageIds.push(messageId);
            }

            // Apply additional updates if provided (for order processing)
            if (additionalUpdates && typeof additionalUpdates === 'function') {
                additionalUpdates(accounts[userIndex]);
            }

            // Write back to file
            fs.writeFileSync(this.accountsPath, JSON.stringify(accounts, null, 2));

            return { success: true, message: 'Message ID added to user successfully' };
        } catch (error) {
            return { success: false, error: error.message || 'Failed to add message ID to user' };
        }
    }

    /**
     * Add message ID to all users' message lists
     * @param {string} messageId - Message ID to add to all users
     * @returns {Object} - Result object with success status
     */
    addMessageToAllUsers(messageId) {
        try {
            const accounts = this.readAllAccounts();
            
            accounts.forEach(account => {
                if (!account.messageIds) {
                    account.messageIds = [];
                }
                
                if (!account.messageIds.includes(messageId)) {
                    account.messageIds.push(messageId);
                }
            });

            // Write back to file
            fs.writeFileSync(this.accountsPath, JSON.stringify(accounts, null, 2));

            return { success: true, message: 'Message ID added to all users successfully' };
        } catch (error) {
            return { success: false, error: error.message || 'Failed to add message ID to all users' };
        }
    }

    /**
     * Send a draft message (change status from draft to sent and add to user accounts)
     * @param {string} messageId - ID of the message to send
     * @returns {Object} - Result object with success status
     */
    sendMessage(messageId) {
        try {
            const messages = this.readAllMessages();
            const messageIndex = messages.findIndex(msg => msg.id === messageId);
            
            if (messageIndex === -1) {
                return { success: false, error: "Message not found" };
            }

            const message = messages[messageIndex];
            
            if (message.status !== 'draft') {
                return { success: false, error: "Message is not a draft" };
            }

            // Update message status to sent
            const now = new Date();
            const currentDateTime = `${now.toLocaleDateString()} ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
            
            messages[messageIndex].status = 'sent';
            messages[messageIndex].dateSent = currentDateTime;
            messages[messageIndex].lastUpdate = currentDateTime;

            // Write back to messages file
            fs.writeFileSync(this.messagesPath, JSON.stringify(messages, null, 2));

            // Now add the message to user accounts
            if (message.recipient === 'all') {
                this.addMessageToAllUsers(messageId);
            } else {
                this.addMessageToUser(message.recipient, messageId);
            }

            return { success: true, message: 'Message sent successfully' };
        } catch (error) {
            return { success: false, error: error.message || 'Failed to send message' };
        }
    }

    /**
     * Mark a specific message as read
     * @param {string} email - User's email address
     * @param {string} messageId - ID of the message to mark as read
     * @returns {Object} - Result object with success status
     */
    markMessageAsRead(email, messageId) {
        try {
            const accounts = this.readAllAccounts();
            const user = accounts.find(acc => acc.email === email);
            
            if (!user) {
                return { success: false, error: "User not found" };
            }

            // Check if user has this message
            if (!user.messageIds || !user.messageIds.includes(messageId)) {
                return { success: false, error: "Message not found for this user" };
            }

            // Check if message exists
            const messages = this.readAllMessages();
            const message = messages.find(msg => msg.id === messageId);
            if (!message) {
                return { success: false, error: "Message not found" };
            }

            // Update read status
            const readStatus = this.readReadStatus();
            if (!readStatus[email]) {
                readStatus[email] = {};
            }

            const now = new Date();
            const readDate = now.toLocaleDateString();
            const readTime = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            const readDateTime = `${readDate} ${readTime}`;
            
            readStatus[email][messageId] = {
                read: true,
                readOn: `${readDate} at ${readTime}`
            };

            // Update the message's dateReadReceived field
            const messageIndex = messages.findIndex(msg => msg.id === messageId);
            if (messageIndex !== -1) {
                messages[messageIndex].dateReadReceived = readDateTime;
                messages[messageIndex].lastUpdate = readDateTime;
                fs.writeFileSync(this.messagesPath, JSON.stringify(messages, null, 2));
            }

            // Write back to file
            fs.writeFileSync(this.readStatusPath, JSON.stringify(readStatus, null, 2));

            return { 
                success: true, 
                message: 'Message marked as read',
                readOn: readStatus[email][messageId].readOn
            };
        } catch (error) {
            return { success: false, error: error.message || 'Failed to mark message as read' };
        }
    }

    /**
     * Mark all messages as read for a user
     * @param {string} email - User's email address
     * @returns {Object} - Result object with success status
     */
    markAllMessagesAsRead(email) {
        try {
            const accounts = this.readAllAccounts();
            const user = accounts.find(acc => acc.email === email);
            
            if (!user) {
                return { success: false, error: "User not found" };
            }

            if (!user.messageIds || user.messageIds.length === 0) {
                return { success: true, message: 'No messages to mark as read' };
            }

            // Update read status for all user's messages
            const readStatus = this.readReadStatus();
            if (!readStatus[email]) {
                readStatus[email] = {};
            }

            const now = new Date();
            const readDate = now.toLocaleDateString();
            const readTime = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            
            let markedCount = 0;
            user.messageIds.forEach(messageId => {
                if (!readStatus[email][messageId] || !readStatus[email][messageId].read) {
                    readStatus[email][messageId] = {
                        read: true,
                        readOn: `${readDate} at ${readTime}`
                    };
                    markedCount++;
                }
            });

            // Write back to file
            fs.writeFileSync(this.readStatusPath, JSON.stringify(readStatus, null, 2));

            return { 
                success: true, 
                message: `${markedCount} message(s) marked as read`
            };
        } catch (error) {
            return { success: false, error: error.message || 'Failed to mark messages as read' };
        }
    }

    /**
     * Get unread message count for a user
     * @param {string} email - User's email address
     * @returns {Object} - Result object with success status and count
     */
    getUnreadMessageCount(email) {
        try {
            const accounts = this.readAllAccounts();
            const user = accounts.find(acc => acc.email === email);
            
            if (!user) {
                return { success: false, error: "User not found" };
            }

            const readStatus = this.readReadStatus();
            const userReadStatus = readStatus[email] || {};

            const unreadCount = (user.messageIds || []).filter(messageId => 
                !userReadStatus[messageId] || !userReadStatus[messageId].read
            ).length;

            return {
                success: true,
                unreadCount: unreadCount
            };
        } catch (error) {
            return { success: false, error: error.message || 'Failed to get unread count' };
        }
    }

    /**
     * Delete a specific message
     * @param {string} messageId - ID of the message to delete
     * @returns {Object} - Result object with success status
     */
    deleteMessage(messageId) {
        try {
            const messages = this.readAllMessages();
            const messageIndex = messages.findIndex(msg => msg.id === messageId);
            
            if (messageIndex === -1) {
                return { success: false, error: "Message not found" };
            }

            // Remove the message from messages array
            messages.splice(messageIndex, 1);

            // Write back to messages file
            fs.writeFileSync(this.messagesPath, JSON.stringify(messages, null, 2));

            // Remove message ID from all users
            const accounts = this.readAllAccounts();
            accounts.forEach(account => {
                if (account.messageIds) {
                    const idIndex = account.messageIds.indexOf(messageId);
                    if (idIndex !== -1) {
                        account.messageIds.splice(idIndex, 1);
                    }
                }
            });

            // Write back to accounts file
            fs.writeFileSync(this.accountsPath, JSON.stringify(accounts, null, 2));

            // Remove read status for this message from all users
            const readStatus = this.readReadStatus();
            Object.keys(readStatus).forEach(email => {
                if (readStatus[email][messageId]) {
                    delete readStatus[email][messageId];
                }
            });

            // Write back to read status file
            fs.writeFileSync(this.readStatusPath, JSON.stringify(readStatus, null, 2));

            return { success: true, message: 'Message deleted successfully' };
        } catch (error) {
            return { success: false, error: error.message || 'Failed to delete message' };
        }
    }

    /**
     * Read all accounts from the JSON file
     * @returns {Array} - Array of account objects
     */
    readAllAccounts() {
        try {
            const fileContent = fs.readFileSync(this.accountsPath, 'utf8');
            return JSON.parse(fileContent);
        } catch (error) {
            return [];
        }
    }

    /**
     * Read all messages from the JSON file
     * @returns {Array} - Array of message objects
     */
    readAllMessages() {
        try {
            const fileContent = fs.readFileSync(this.messagesPath, 'utf8');
            return JSON.parse(fileContent);
        } catch (error) {
            return [];
        }
    }

    /**
     * Read read status from the JSON file
     * @returns {Object} - Object containing read status for all users
     */
    readReadStatus() {
        try {
            const fileContent = fs.readFileSync(this.readStatusPath, 'utf8');
            return JSON.parse(fileContent);
        } catch (error) {
            return {};
        }
    }
}

module.exports = Messages; 