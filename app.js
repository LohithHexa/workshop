// DOM Elements - Main navigation
const optionsContainer = document.getElementById('options-container');
const loginOption = document.getElementById('login-option');
const chatbotOption = document.getElementById('chatbot-option');
const loginContainer = document.getElementById('login-container');
const chatContainer = document.getElementById('chat-container');
const backFromLoginBtn = document.getElementById('back-from-login');
const backFromChatBtn = document.getElementById('back-from-chat');

// DOM Elements - Login and Policy
const loginButton = document.getElementById('login-button');
const policySection = document.getElementById('policy-section');
const username = document.getElementById('username');
const password = document.getElementById('password');

// DOM Elements - Chatbot
const chatMessages = document.getElementById('chat-messages');
const userInput = document.getElementById('user-input');
const sendButton = document.getElementById('send-btn');

// Chat History for context
let chatHistory = [];

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    // Set up navigation between sections
    setupNavigation();
    
    // Add chatbot event listeners
    sendButton.addEventListener('click', handleUserMessage);
    userInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleUserMessage();
        }
        
        // Auto-resize the textarea
        setTimeout(() => {
            userInput.style.height = 'auto';
            userInput.style.height = Math.min(userInput.scrollHeight, 100) + 'px';
        }, 0);
    });
    
    // Store initial bot message in chat history
    chatHistory.push({
        role: "model",
        parts: [{
            text: "Hello! I'm your insurance assistant. How can I help you today? You can ask me about policy coverage, claim procedures, or insurance products."
        }]
    });
});

// Setup navigation between different sections
function setupNavigation() {
    // Option selection
    loginOption.addEventListener('click', () => {
        showSection(loginContainer);
    });
    
    chatbotOption.addEventListener('click', () => {
        showSection(chatContainer);
        // Focus on input field when chatbot is opened
        userInput.focus();
    });
    
    // Back buttons
    backFromLoginBtn.addEventListener('click', () => {
        showSection(optionsContainer);
    });
    
    backFromChatBtn.addEventListener('click', () => {
        showSection(optionsContainer);
    });
    
    // Login button
    loginButton.addEventListener('click', () => {
        // Simple validation
        if (username.value.trim() && password.value.trim()) {
            loginContainer.querySelector('.login-form').classList.add('hidden');
            policySection.classList.remove('hidden');
        } else {
            alert('Please enter both username and password.');
        }
    });
    
    // Buy buttons
    document.querySelectorAll('.buy-button').forEach(button => {
        button.addEventListener('click', function() {
            const policyName = this.parentElement.querySelector('h4').innerText;
            alert(`Thank you for purchasing ${policyName}! Your policy has been activated.`);
        });
    });
}

// Show a section and hide others
function showSection(sectionToShow) {
    // Hide all sections
    optionsContainer.classList.add('hidden');
    loginContainer.classList.add('hidden');
    chatContainer.classList.add('hidden');
    
    // Reset login form
    if (sectionToShow !== loginContainer) {
        loginContainer.querySelector('.login-form').classList.remove('hidden');
        policySection.classList.add('hidden');
        username.value = '';
        password.value = '';
    }
    
    // Show the requested section
    sectionToShow.classList.remove('hidden');
}

// Handle user messages
async function handleUserMessage() {
    const message = userInput.value.trim();
    
    // Don't send empty messages
    if (!message) return;
    
    // Add user message to UI
    appendMessage(message, 'user');
    
    // Clear and resize input field
    userInput.value = '';
    userInput.style.height = 'auto';
    
    // Show typing indicator
    showTypingIndicator();
    
    // Add user message to chat history
    chatHistory.push({
        role: "user",
        parts: [{
            text: message
        }]
    });
    
    try {
        // Call Gemini API
        const response = await callGeminiAPI(message);
        
        // Hide typing indicator
        hideTypingIndicator();
        
        // Add bot response to UI
        appendMessage(response, 'bot');
        
        // Add bot response to chat history
        chatHistory.push({
            role: "model",
            parts: [{
                text: response
            }]
        });
        
        // Limit chat history length to prevent token limits
        if (chatHistory.length > 10) {
            // Keep the first message (system context) and last 9 messages
            chatHistory = [chatHistory[0], ...chatHistory.slice(-9)];
        }
    } catch (error) {
        // Hide typing indicator
        hideTypingIndicator();
        
        // Show error message
        appendMessage("Sorry, I'm having trouble connecting right now. Please try again later.", 'bot');
        console.error("API Error:", error);
    }
    
    // Scroll to bottom
    scrollToBottom();
}

// Call the Gemini API
async function callGeminiAPI(userMessage) {
    const url = `${CONFIG.API_URL}${CONFIG.MODEL}:generateContent?key=${CONFIG.API_KEY}`;
    
    // Create a clean copy of chat history for the API request
    const apiChatHistory = chatHistory.map(msg => ({
        role: msg.role,
        parts: msg.parts
    }));
    
    // Add system message at the beginning if it's not there already
    if (apiChatHistory[0]?.role !== "model" || !apiChatHistory[0]?.parts[0]?.text.includes("insurance assistant")) {
        apiChatHistory.unshift({
            role: "model",
            parts: [{ text: CONFIG.SYSTEM_PROMPT }]
        });
    }
    
    const requestBody = {
        contents: apiChatHistory,
        generationConfig: {
            temperature: 0.2,
            maxOutputTokens: 800,
            topP: 0.95,
            topK: 40
        }
    };
    
    try {
        const response = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(requestBody)
        });
        
        if (!response.ok) {
            throw new Error(`API returned status code ${response.status}`);
        }
        
        const data = await response.json();
        
        // Extract the response text
        if (data.candidates && data.candidates[0]?.content?.parts && data.candidates[0].content.parts[0]?.text) {
            return data.candidates[0].content.parts[0].text;
        } else {
            throw new Error("Unexpected API response format");
        }
    } catch (error) {
        console.error("Error calling Gemini API:", error);
        throw error;
    }
}

// Append a message to the chat UI
function appendMessage(message, sender) {
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message', sender);
    
    const messageContent = document.createElement('div');
    messageContent.classList.add('message-content');
    
    // Process message text (handle markdown-like formatting for bot messages)
    let processedMessage = message;
    if (sender === 'bot') {
        // Convert markdown-style bold text
        processedMessage = processedMessage.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        
        // Convert markdown-style bullet points
        processedMessage = processedMessage.replace(/^- (.*)/gm, '• $1');
        
        // Convert line breaks to <br>
        processedMessage = processedMessage.replace(/\n/g, '<br>');
    }
    
    messageContent.innerHTML = `<p>${processedMessage}</p>`;
    messageDiv.appendChild(messageContent);
    chatMessages.appendChild(messageDiv);
    
    // Scroll to bottom
    scrollToBottom();
}

// Show typing indicator
function showTypingIndicator() {
    const typingDiv = document.createElement('div');
    typingDiv.classList.add('typing-indicator');
    typingDiv.id = 'typing-indicator';
    
    typingDiv.innerHTML = `
        <span></span>
        <span></span>
        <span></span>
    `;
    
    chatMessages.appendChild(typingDiv);
    scrollToBottom();
}

// Hide typing indicator
function hideTypingIndicator() {
    const typingIndicator = document.getElementById('typing-indicator');
    if (typingIndicator) {
        typingIndicator.remove();
    }
}

// Scroll chat to bottom
function scrollToBottom() {
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Ensure textarea resizes as user types
userInput.addEventListener('input', function() {
    this.style.height = 'auto';
    this.style.height = Math.min(this.scrollHeight, 100) + 'px';
});
