// Configuration for the chatbot
const CONFIG = {
    // API Key (in a real production environment, this should not be exposed in client-side code)
    // Use environment variables or a backend proxy instead
    API_KEY: "AIzaSyAIOXEvmAL6miAiOkrGzURpRI4YxT6Jn3U",
    
    // Model configuration
    MODEL: "gemini-2.0-flash",
    
    // API endpoint
    API_URL: "https://generativelanguage.googleapis.com/v1beta/models/",
    
    // System prompt to guide the AI's behavior
    SYSTEM_PROMPT: "You are an AI insurance assistant helping customers with insurance-related queries. " +
                   "Provide accurate, helpful information about insurance policies, claims procedures, " +
                   "coverage details, and product comparisons. Keep responses concise and professional. " +
                   "If you don't know something, say so rather than providing incorrect information. " +
                   "Do not discuss topics unrelated to insurance."
};
