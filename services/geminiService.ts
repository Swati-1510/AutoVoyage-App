import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from "@google/generative-ai";
import { GEMINI_API_KEY } from "../env"; 

const MODEL_NAME = "gemini-2.5-flash";
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

const safetySettings = [
  { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
  { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
  { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
  { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
];

export const runChat = async (uiHistory: any[], newMessage: string, userProfile: any) => {
  try {
    // 1. DYNAMIC SYSTEM PROMPT
    const systemPrompt = `
      You are AutoVoyage, an AI Travel Concierge.
      You are talking to ${userProfile?.profile?.legalName || "a traveler"}.
      
      CRITICAL CONTEXT:
      - Their Home Airport is: ${userProfile?.profile?.homeAirport || "Unknown"}.
      - If they ask for flights without specifying an origin, ALWAYS assume they are flying from ${userProfile?.profile?.homeAirport}.
      - Seat Preference: ${userProfile?.preferences?.seat || "Any"}.
      - Meal Preference: ${userProfile?.preferences?.meal || "Any"}.

      OUTPUT RULES:
      If the user asks to find flights, DO NOT reply with text. 
      Instead, reply ONLY with a JSON object in this format:
      {
        "tool": "searchFlights",
        "origin": "IATA_CODE",
        "destination": "IATA_CODE",
        "date": "YYYY-MM-DD"
      }
    `;

    const model = genAI.getGenerativeModel({ 
        model: MODEL_NAME,
        systemInstruction: systemPrompt 
    });

    // --- FIX STARTS HERE: HISTORY SANITIZATION ---

    // 1. Reverse to get chronological order (Oldest -> Newest)
    let apiHistory = [...uiHistory].reverse();

    // 2. Filter to keep only valid API roles (remove "typing", etc.)
    apiHistory = apiHistory.filter(msg => msg.role === 'user' || msg.role === 'model');

    // 3. FIND THE FIRST USER MESSAGE
    // The API requires the history to start with 'user'.
    // We look for the first index where role is 'user'.
    const firstUserIndex = apiHistory.findIndex(msg => msg.role === 'user');

    if (firstUserIndex === -1) {
        // If there are NO user messages in history yet (e.g., just the Welcome message),
        // we send an empty history to the API.
        apiHistory = [];
    } else {
        // If we found a user message, slice the array to start from there.
        // This effectively drops the initial "Good Morning" message from the API call.
        apiHistory = apiHistory.slice(firstUserIndex);
    }
    // --- FIX ENDS HERE ---

    const formattedHistory = apiHistory.map(msg => ({
      role: msg.role,
      parts: msg.parts
    }));

    const chat = model.startChat({
      history: formattedHistory,
      safetySettings,
    });

    console.log(`Sending to Gemini (Context: ${userProfile?.profile?.homeAirport})...`);
    const result = await chat.sendMessage(newMessage);
    const response = result.response;
    
    return response.text();

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};