// AI Chat Interface - JavaScript
// Created by Rev.Nandarathana

class ChatApp {
    constructor() {
        this.messages = [];
        this.currentChatId = this.generateChatId();
        this.isGenerating = false;
        this.abortController = null;
        this.lastIncompleteMessage = null;
        
        this.initElements();
        this.bindEvents();
        this.loadModels();
        this.loadChatHistory();
    }

    initElements() {
        // Sidebar elements
        this.sidebar = document.querySelector('.sidebar');
        this.newChatBtn = document.getElementById('newChatBtn');
        this.chatHistory = document.getElementById('chatHistory');
        this.modelSelect = document.getElementById('modelSelect');
        this.searchToggle = document.getElementById('searchToggle');
        
        // Main chat elements
        this.menuToggle = document.getElementById('menuToggle');
        this.currentChatTitle = document.getElementById('currentChatTitle');
        this.statusIndicator = document.getElementById('statusIndicator');
        this.chatContainer = document.getElementById('chatContainer');
        this.messagesWrapper = document.getElementById('messagesWrapper');
        this.welcomeMessage = document.getElementById('welcomeMessage');
        this.messagesList = document.getElementById('messagesList');
        this.typingIndicator = document.getElementById('typingIndicator');
        
        // Input elements
        this.inputArea = document.getElementById('inputArea');
        this.messageInput = document.getElementById('messageInput');
        this.sendBtn = document.getElementById('sendBtn');
        this.searchBtn = document.getElementById('searchBtn');
        
        // Modal elements
        this.continueModal = document.getElementById('continueModal');
        this.cancelContinue = document.getElementById('cancelContinue');
        this.confirmContinue = document.getElementById('confirmContinue');
    }

    bindEvents() {
        // New chat button
        this.newChatBtn.addEventListener('click', () => this.startNewChat());
        
        // Menu toggle for mobile
        this.menuToggle.addEventListener('click', () => {
            this.sidebar.classList.toggle('open');
        });
        
        // Send message
        this.sendBtn.addEventListener('click', () => this.sendMessage());
        
        // Search button toggle
        this.searchBtn.addEventListener('click', () => {
            this.searchToggle.checked = !this.searchToggle.checked;
            this.searchBtn.classList.toggle('active', this.searchToggle.checked);
        });
        
        // Enter key to send
        this.messageInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });
        
        // Auto-resize textarea
        this.messageInput.addEventListener('input', () => {
            this.messageInput.style.height = 'auto';
            this.messageInput.style.height = Math.min(this.messageInput.scrollHeight, 200) + 'px';
        });
        
        // Continue modal
        this.cancelContinue.addEventListener('click', () => {
            this.continueModal.style.display = 'none';
            this.lastIncompleteMessage = null;
        });
        
        this.confirmContinue.addEventListener('click', () => {
            this.continueModal.style.display = 'none';
            this.continueLastResponse();
        });
        
        // Close sidebar when clicking outside on mobile
        document.addEventListener('click', (e) => {
            if (window.innerWidth <= 768 && 
                !this.sidebar.contains(e.target) && 
                !this.menuToggle.contains(e.target)) {
                this.sidebar.classList.remove('open');
            }
        });
    }

    generateChatId() {
        return 'chat_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    async loadModels() {
        try {
            const response = await fetch('/api/models');
            const data = await response.json();
            
            if (data.models && data.models.length > 0) {
                this.modelSelect.innerHTML = '';
                data.models.forEach(model => {
                    const option = document.createElement('option');
                    option.value = model;
                    option.textContent = this.formatModelName(model);
                    this.modelSelect.appendChild(option);
                });
            }
        } catch (error) {
            console.error('Error loading models:', error);
        }
    }

    formatModelName(name) {
        return name
            .replace(/[:.]/g, ' ')
            .split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    }

    loadChatHistory() {
        const history = JSON.parse(localStorage.getItem('chatHistory') || '[]');
        this.renderChatHistory(history);
    }

    saveChatHistory() {
        const chats = Array.from(this.chatHistory.children).map(item => ({
            id: item.dataset.chatId,
            title: item.querySelector('.chat-title').textContent,
            timestamp: item.dataset.timestamp
        }));
        localStorage.setItem('chatHistory', JSON.stringify(chats));
    }

    renderChatHistory(chats) {
        this.chatHistory.innerHTML = '';
        
        chats.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        
        chats.forEach(chat => {
            const item = document.createElement('div');
            item.className = 'chat-history-item';
            item.dataset.chatId = chat.id;
            item.dataset.timestamp = chat.timestamp;
            item.innerHTML = `
                <span class="chat-icon">💬</span>
                <span class="chat-title">${this.escapeHtml(chat.title)}</span>
            `;
            item.addEventListener('click', () => this.loadChat(chat.id));
            this.chatHistory.appendChild(item);
        });
    }

    startNewChat() {
        this.currentChatId = this.generateChatId();
        this.messages = [];
        this.messagesList.innerHTML = '';
        this.welcomeMessage.style.display = 'block';
        this.currentChatTitle.textContent = 'New Conversation';
        this.sidebar.classList.remove('open');
        
        // Add to history
        const historyItem = document.createElement('div');
        historyItem.className = 'chat-history-item active';
        historyItem.dataset.chatId = this.currentChatId;
        historyItem.dataset.timestamp = new Date().toISOString();
        historyItem.innerHTML = `
            <span class="chat-icon">💬</span>
            <span class="chat-title">New Conversation</span>
        `;
        historyItem.addEventListener('click', () => this.loadChat(this.currentChatId));
        
        // Remove active class from other items
        this.chatHistory.querySelectorAll('.chat-history-item').forEach(item => {
            item.classList.remove('active');
        });
        
        this.chatHistory.insertBefore(historyItem, this.chatHistory.firstChild);
        this.saveChatHistory();
    }

    loadChat(chatId) {
        // In a full implementation, you would load messages from storage/server
        this.currentChatId = chatId;
        this.messages = [];
        this.messagesList.innerHTML = '';
        this.welcomeMessage.style.display = 'block';
        
        // Update active state
        this.chatHistory.querySelectorAll('.chat-history-item').forEach(item => {
            item.classList.toggle('active', item.dataset.chatId === chatId);
        });
        
        this.sidebar.classList.remove('open');
    }

    getCurrentTime() {
        return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    addMessage(role, content, isStreaming = false) {
        this.welcomeMessage.style.display = 'none';
        
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${role}`;
        messageDiv.dataset.role = role;
        
        const avatar = role === 'user' ? '👤' : '🤖';
        const author = role === 'user' ? 'You' : 'AI Assistant';
        
        messageDiv.innerHTML = `
            <div class="message-avatar">${avatar}</div>
            <div class="message-content">
                <div class="message-header">
                    <span class="message-author">${author}</span>
                    <span class="message-time">${this.getCurrentTime()}</span>
                </div>
                <div class="message-text${isStreaming ? ' streaming' : ''}">${this.escapeHtml(content)}</div>
                ${role === 'ai' ? `
                    <div class="message-actions">
                        <button class="action-button copy-btn">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                            </svg>
                            Copy
                        </button>
                    </div>
                ` : ''}
            </div>
        `;
        
        // Add copy functionality
        const copyBtn = messageDiv.querySelector('.copy-btn');
        if (copyBtn) {
            copyBtn.addEventListener('click', () => {
                const text = messageDiv.querySelector('.message-text').textContent;
                navigator.clipboard.writeText(text);
                copyBtn.innerHTML = '✓ Copied!';
                setTimeout(() => {
                    copyBtn.innerHTML = `
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                        </svg>
                        Copy
                    `;
                }, 2000);
            });
        }
        
        this.messagesList.appendChild(messageDiv);
        this.scrollToBottom();
        
        // Store message
        this.messages.push({ role, content, element: messageDiv });
        
        return messageDiv;
    }

    updateMessageContent(element, content) {
        const textElement = element.querySelector('.message-text');
        if (textElement) {
            textElement.textContent = content;
        }
        this.scrollToBottom();
    }

    scrollToBottom() {
        this.chatContainer.scrollTop = this.chatContainer.scrollHeight;
    }

    showTypingIndicator() {
        this.typingIndicator.style.display = 'flex';
        this.scrollToBottom();
    }

    hideTypingIndicator() {
        this.typingIndicator.style.display = 'none';
    }

    updateStatus(status, isError = false) {
        const statusDot = this.statusIndicator.querySelector('.status-dot');
        const statusText = this.statusIndicator.querySelector('.status-text');
        
        statusText.textContent = status;
        
        if (isError) {
            statusDot.style.background = 'var(--accent-error)';
        } else if (this.isGenerating) {
            statusDot.style.background = 'var(--accent-warning)';
        } else {
            statusDot.style.background = 'var(--accent-success)';
        }
    }

    async sendMessage() {
        const message = this.messageInput.value.trim();
        
        if (!message || this.isGenerating) return;
        
        // Clear input
        this.messageInput.value = '';
        this.messageInput.style.height = 'auto';
        
        // Add user message
        this.addMessage('user', message);
        
        // Store in conversation history
        const conversationHistory = this.messages.map(m => ({
            role: m.role,
            content: m.content
        }));
        
        // Get settings
        const model = this.modelSelect.value;
        const useSearch = this.searchToggle.checked;
        
        // Update UI
        this.isGenerating = true;
        this.sendBtn.classList.add('loading');
        this.sendBtn.disabled = true;
        this.updateStatus('Generating...');
        this.showTypingIndicator();
        
        // Create abort controller for cancellation
        this.abortController = new AbortController();
        
        try {
            // Create AI message placeholder
            const aiMessage = this.addMessage('ai', '', true);
            const textElement = aiMessage.querySelector('.message-text');
            let fullContent = '';
            
            // Make streaming request
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    message: message,
                    model: model,
                    use_search: useSearch,
                    history: conversationHistory
                }),
                signal: this.abortController.signal
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            // Read streaming response
            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let buffer = '';
            let wasInterrupted = false;
            
            while (true) {
                const { done, value } = await reader.read();
                
                if (done) break;
                
                buffer += decoder.decode(value, { stream: true });
                
                // Process Server-Sent Events
                const lines = buffer.split('\n');
                buffer = lines.pop() || ''; // Keep incomplete line in buffer
                
                for (const line of lines) {
                    if (line.startsWith('data: ')) {
                        const data = line.slice(6);
                        
                        if (data === '[DONE]') {
                            break;
                        }
                        
                        try {
                            const parsed = JSON.parse(data);
                            if (parsed.content) {
                                fullContent += parsed.content;
                                textElement.textContent = fullContent;
                                this.scrollToBottom();
                            }
                        } catch (e) {
                            // Skip invalid JSON
                        }
                    }
                }
            }
            
            // Check if response seems incomplete
            const isIncomplete = this.checkIfIncomplete(fullContent);
            
            if (isIncomplete) {
                this.lastIncompleteMessage = {
                    content: fullContent,
                    model: model,
                    useSearch: useSearch,
                    history: [...conversationHistory, { role: 'assistant', content: fullContent }]
                };
                
                // Show continue button
                setTimeout(() => {
                    this.showContinueModal();
                }, 500);
            }
            
            // Remove streaming class
            textElement.classList.remove('streaming');
            
            // Update stored message
            const msgIndex = this.messages.findIndex(m => m.element === aiMessage);
            if (msgIndex !== -1) {
                this.messages[msgIndex].content = fullContent;
            }
            
            // Update chat title if first message
            if (this.messages.filter(m => m.role === 'user').length === 1) {
                this.updateChatTitle(message);
            }
            
        } catch (error) {
            if (error.name === 'AbortError') {
                console.log('Request aborted');
            } else {
                console.error('Error sending message:', error);
                this.updateStatus('Error', true);
                
                // Show error message
                const errorMsg = this.addMessage('ai', 
                    'Sorry, I encountered an error. Please make sure Ollama is running and try again.');
                errorMsg.querySelector('.message-text').classList.remove('streaming');
            }
        } finally {
            this.isGenerating = false;
            this.sendBtn.classList.remove('loading');
            this.sendBtn.disabled = false;
            this.hideTypingIndicator();
            this.updateStatus('Ready');
            this.abortController = null;
        }
    }

    checkIfIncomplete(content) {
        // Check for common signs of incomplete responses
        const trimmed = content.trim();
        
        // Ends with punctuation that suggests continuation
        const continuesPattern = /(\.\.\.|and|but|however|therefore|moreover|furthermore|in conclusion|to summarize|finally|next|then)\s*$/i;
        
        // Unclosed brackets or quotes
        const openBrackets = (content.match(/\(/g) || []).length;
        const closeBrackets = (content.match(/\)/g) || []).length;
        const openBraces = (content.match(/{/g) || []).length;
        const closeBraces = (content.match(/}/g) || []).length;
        
        // Very short response for complex query
        const isShort = content.length < 50;
        
        return continuesPattern.test(trimmed) || 
               openBrackets !== closeBrackets || 
               openBraces !== closeBraces;
    }

    showContinueModal() {
        this.continueModal.style.display = 'flex';
    }

    async continueLastResponse() {
        if (!this.lastIncompleteMessage) return;
        
        const continuePrompt = "Please continue your previous response from where it stopped. Continue naturally without repeating what you already said.";
        
        // Add the continue prompt as a user message
        this.addMessage('user', continuePrompt);
        
        const conversationHistory = this.lastIncompleteMessage.history;
        
        // Update UI
        this.isGenerating = true;
        this.sendBtn.classList.add('loading');
        this.sendBtn.disabled = true;
        this.updateStatus('Continuing...');
        this.showTypingIndicator();
        
        this.abortController = new AbortController();
        
        try {
            const aiMessage = this.addMessage('ai', '', true);
            const textElement = aiMessage.querySelector('.message-text');
            let fullContent = '';
            
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    message: continuePrompt,
                    model: this.lastIncompleteMessage.model,
                    use_search: false,
                    history: conversationHistory
                }),
                signal: this.abortController.signal
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let buffer = '';
            
            while (true) {
                const { done, value } = await reader.read();
                
                if (done) break;
                
                buffer += decoder.decode(value, { stream: true });
                
                const lines = buffer.split('\n');
                buffer = lines.pop() || '';
                
                for (const line of lines) {
                    if (line.startsWith('data: ')) {
                        const data = line.slice(6);
                        
                        if (data === '[DONE]') {
                            break;
                        }
                        
                        try {
                            const parsed = JSON.parse(data);
                            if (parsed.content) {
                                fullContent += parsed.content;
                                textElement.textContent = fullContent;
                                this.scrollToBottom();
                            }
                        } catch (e) {
                            // Skip invalid JSON
                        }
                    }
                }
            }
            
            textElement.classList.remove('streaming');
            
            const msgIndex = this.messages.findIndex(m => m.element === aiMessage);
            if (msgIndex !== -1) {
                this.messages[msgIndex].content = fullContent;
            }
            
            // Check if still incomplete
            const isIncomplete = this.checkIfIncomplete(fullContent);
            if (isIncomplete) {
                this.lastIncompleteMessage = {
                    content: fullContent,
                    model: this.lastIncompleteMessage.model,
                    useSearch: false,
                    history: [...conversationHistory, { role: 'assistant', content: fullContent }]
                };
                setTimeout(() => this.showContinueModal(), 500);
            } else {
                this.lastIncompleteMessage = null;
            }
            
        } catch (error) {
            if (error.name !== 'AbortError') {
                console.error('Error continuing response:', error);
                this.updateStatus('Error', true);
            }
        } finally {
            this.isGenerating = false;
            this.sendBtn.classList.remove('loading');
            this.sendBtn.disabled = false;
            this.hideTypingIndicator();
            this.updateStatus('Ready');
            this.abortController = null;
        }
    }

    updateChatTitle(title) {
        const truncatedTitle = title.length > 30 ? title.substring(0, 30) + '...' : title;
        this.currentChatTitle.textContent = truncatedTitle;
        
        // Update in history
        const activeItem = this.chatHistory.querySelector('.chat-history-item.active');
        if (activeItem) {
            activeItem.querySelector('.chat-title').textContent = truncatedTitle;
            this.saveChatHistory();
        }
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.chatApp = new ChatApp();
});
