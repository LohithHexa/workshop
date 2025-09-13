# Insurance Chatbot

A responsive, lightweight chatbot interface that connects to the Gemini API for handling insurance-related queries.

## Features

- Responsive UI that works on desktop and mobile devices
- Real-time chat interface with typing indicators
- Direct integration with Google's Gemini AI model
- Focused on insurance-related queries (policies, claims, coverage)
- Lightweight implementation using only HTML, CSS, and vanilla JavaScript

## Usage

1. Open `index.html` in a web browser
2. Type your insurance-related question in the input field
3. Press Enter or click the send button to submit your question
4. The AI will respond with relevant insurance information

## Security Note

In a production environment, the API key should not be exposed in client-side code. Consider:
- Using environment variables with a proper backend
- Implementing a proxy server to make API calls
- Using a service like Firebase Cloud Functions to securely handle API requests

## File Structure

- `index.html` - Main HTML structure
- `styles.css` - Styling for the chatbot interface
- `app.js` - Core functionality and API integration
- `config.js` - Configuration settings including API key

## API Integration

This chatbot uses the Gemini 2.0 Flash model from Google's Generative AI API. The model is configured to provide helpful, accurate information about insurance topics while maintaining a professional tone.

## License

MIT License
"# workshop" 
