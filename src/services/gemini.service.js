const { GoogleGenerativeAI } = require("@google/generative-ai");

/**
 * Service to handle all interactions with the Google Gemini API.
 */
class GeminiService {
    constructor() {
        this.genAI = null;
        this.model = null;
        this.isInitialized = false;
    }

    init() {
        if (this.isInitialized) return;

        if (!process.env.GEMINI_API_KEY) {
            console.error("GEMINI_API_KEY is missing in environmental variables.");
            return;
        }

        this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        this.model = this.genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
        this.isInitialized = true;
    }

    /**
     * Analyzes content for AI detection and provides a humanized version.
     * @param {string} text - The input text to analyze.
     * @param {object} options - Options like tone, intensity, etc.
     * @returns {Promise<object>} Analysis result.
     */
    async analyzeContent(text, options = {}) {
        this.init();

        if (!this.model) {
            throw new Error("Gemini API not initialized properly. Check your API key.");
        }

        const prompt = this.generatePrompt(text, options);

        try {
            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            const content = response.text();

            // Expected JSON format from the model
            return this.parseResponse(content);
        } catch (error) {
            console.error("Gemini API Error Detail:", error);
            const errorMessage = error.message.includes("API_KEY_INVALID")
                ? "Invalid Gemini API Key. Please check your .env file."
                : error.message.includes("quota")
                    ? "Gemini API quota exceeded. Please try again later."
                    : `AI Engine Error: ${error.message}`;
            throw new Error(errorMessage);
        }
    }

    generatePrompt(text, options) {
        const { tone = 'balanced', intensity = 'standard' } = options;

        return `
        Analyze the following text for AI-generated patterns and rewrite it to sound 100% human-written. 
        Use high perplexity and burstiness. 
        Tone: ${tone}. 
        Intensity: ${intensity}. 
        
        Input Text: 
        "${text}"

        Your response must be a valid JSON object with the following structure:
        {
            "ai_score": (number between 0 and 100 representing probability of AI origin),
            "humanized_result": (the rewritten human-sounding text),
            "verdict": (a short summary of the analysis),
            "confidence": (number between 0 and 100),
            "highlights": (an array of strings showing potentially AI-generated phrases from the original)
        }
        
        Return ONLY the JSON object. Do not include markdown formatting or explanations.
        `;
    }

    parseResponse(content) {
        try {
            // Remove markdown code blocks if present
            const cleanJson = content.replace(/```json|```/g, "").trim();
            const data = JSON.parse(cleanJson);
            
            // Fault-tolerant key mapping
            return {
                aiScore: parseInt(data.aiScore || data.ai_score || data.score || 0),
                humanizedResult: data.humanizedResult || data.humanized_result || data.result || "",
                verdict: data.verdict || data.summary || "Analysis complete.",
                highlights: Array.isArray(data.highlights) ? data.highlights : []
            };
        } catch (error) {
            console.error("Failed to parse Gemini response:", content);
            throw new Error("AI Engine returned an invalid response format.");
        }
    }
}

module.exports = new GeminiService();
