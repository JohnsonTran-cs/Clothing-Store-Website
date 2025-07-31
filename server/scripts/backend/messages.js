const fs = require('fs');
const path = require('path');

class Messages {
    constructor() {
        this.accountsPath = path.join(__dirname, '../../data/accounts/accounts.json');
        this.messagesPath = path.join(__dirname, '../../data/messages/messages.json');
        this.readStatusPath = path.join(__dirname, '../../data/messages/message_read_status.json');
    }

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

            const userMessages = allMessages.filter(message => 
                userMessageIds.includes(message.id)
            );
                            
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

    addMessage(messageData, additionalUpdates = null) {
        try {
            const messages = this.readAllMessages();
            
            const messageId = this.generateMessageId();
            
            const newMessage = {
                id: messageId,
                ...messageData
            };

            messages.push(newMessage);

            fs.writeFileSync(this.messagesPath, JSON.stringify(messages, null, 2));

            if (messageData.status !== 'draft') {
                if (messageData.recipient === 'all') {
                    this.addMessageToAllUsers(messageId);
                } else {
                    this.addMessageToUser(messageData.recipient, messageId, additionalUpdates);
                }
            }

            return { success: true, message: 'Message added successfully', messageId: messageId };
        } catch (error) {
            return { success: false, error: error.message || 'Failed to add message' };
        }
    }

    addMessageToUser(email, messageId, additionalUpdates = null) {
        try {
            const accounts = this.readAllAccounts();
            const userIndex = accounts.findIndex(acc => acc.email === email);
            
            if (userIndex === -1) {
                return { success: false, error: "User not found" };
            }

            if (!accounts[userIndex].messageIds) {
                accounts[userIndex].messageIds = [];
            }

            if (!accounts[userIndex].messageIds.includes(messageId)) {
                accounts[userIndex].messageIds.push(messageId);
            }

            if (additionalUpdates && typeof additionalUpdates === 'function') {
                additionalUpdates(accounts[userIndex]);
            }

            fs.writeFileSync(this.accountsPath, JSON.stringify(accounts, null, 2));

            return { success: true, message: 'Message ID added to user successfully' };
        } catch (error) {
            return { success: false, error: error.message || 'Failed to add message ID to user' };
        }
    }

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

            fs.writeFileSync(this.accountsPath, JSON.stringify(accounts, null, 2));

            return { success: true, message: 'Message ID added to all users successfully' };
        } catch (error) {
            return { success: false, error: error.message || 'Failed to add message ID to all users' };
        }
    }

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

            const now = new Date();
            const currentDateTime = `${now.toLocaleDateString()} ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
            
            messages[messageIndex].status = 'sent';
            messages[messageIndex].dateSent = currentDateTime;
            messages[messageIndex].lastUpdate = currentDateTime;

            fs.writeFileSync(this.messagesPath, JSON.stringify(messages, null, 2));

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

    markMessageAsRead(email, messageId) {
        try {
            const accounts = this.readAllAccounts();
            const user = accounts.find(acc => acc.email === email);
            
            if (!user) {
                return { success: false, error: "User not found" };
            }

            if (!user.messageIds || !user.messageIds.includes(messageId)) {
                return { success: false, error: "Message not found for this user" };
            }

            const messages = this.readAllMessages();
            const message = messages.find(msg => msg.id === messageId);
            if (!message) {
                return { success: false, error: "Message not found" };
            }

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

            const messageIndex = messages.findIndex(msg => msg.id === messageId);
            if (messageIndex !== -1) {
                messages[messageIndex].dateReadReceived = readDateTime;
                messages[messageIndex].lastUpdate = readDateTime;
                fs.writeFileSync(this.messagesPath, JSON.stringify(messages, null, 2));
            }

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

            fs.writeFileSync(this.readStatusPath, JSON.stringify(readStatus, null, 2));

            return { 
                success: true, 
                message: `${markedCount} message(s) marked as read`
            };
        } catch (error) {
            return { success: false, error: error.message || 'Failed to mark messages as read' };
        }
    }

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

    deleteMessage(messageId) {
        try {
            const messages = this.readAllMessages();
            const messageIndex = messages.findIndex(msg => msg.id === messageId);
            
            if (messageIndex === -1) {
                return { success: false, error: "Message not found" };
            }

            messages.splice(messageIndex, 1);

            fs.writeFileSync(this.messagesPath, JSON.stringify(messages, null, 2));

            const accounts = this.readAllAccounts();
            accounts.forEach(account => {
                if (account.messageIds) {
                    const idIndex = account.messageIds.indexOf(messageId);
                    if (idIndex !== -1) {
                        account.messageIds.splice(idIndex, 1);
                    }
                }
            });

            fs.writeFileSync(this.accountsPath, JSON.stringify(accounts, null, 2));

            const readStatus = this.readReadStatus();
            Object.keys(readStatus).forEach(email => {
                if (readStatus[email][messageId]) {
                    delete readStatus[email][messageId];
                }
            });

            fs.writeFileSync(this.readStatusPath, JSON.stringify(readStatus, null, 2));

            return { success: true, message: 'Message deleted successfully' };
        } catch (error) {
            return { success: false, error: error.message || 'Failed to delete message' };
        }
    }

    readAllAccounts() {
        try {
            const fileContent = fs.readFileSync(this.accountsPath, 'utf8');
            return JSON.parse(fileContent);
        } catch (error) {
            return [];
        }
    }

    readAllMessages() {
        try {
            const fileContent = fs.readFileSync(this.messagesPath, 'utf8');
            return JSON.parse(fileContent);
        } catch (error) {
            return [];
        }
    }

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