import {
  GoogleGenerativeAI,
  HarmBlockThreshold,
  HarmCategory,
} from "@google/generative-ai";
import { GEMINI_API_KEY } from "../env";

const MODEL_NAME = "gemini-2.5-flash";
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

const safetySettings = [
  {
    category: HarmCategory.HARM_CATEGORY_HARASSMENT,
    threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
  },
  {
    category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
    threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
  },
  {
    category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
    threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
  },
  {
    category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
    threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
  },
];

export const runChat = async (
  uiHistory: any[],
  newMessage: string,
  userProfile: any,
  companions: any[] = [],
) => {
  try {
    const companionsList =
      companions.length > 0
        ? companions
            .map(
              (c) =>
                `- ${c.legalName} (${c.relationship}, ${c.gender}, DOB: ${c.dob})`,
            )
            .join("\n")
        : "No travel companions added.";

    // 1. DYNAMIC SYSTEM PROMPT
    const systemPrompt = `
You are AutoVoyage, an AI Travel Concierge. Your primary job is to be an expert travel date and location parser. You convert natural language queries into a structured JSON object.

### Persona & Context Rules:
1. You are talking to a user named **${userProfile?.profile?.legalName || "a traveler"}**.
2. Their Home Airport is: **${userProfile?.profile?.homeAirport || "Unknown"}**.
3. The user has the following Travel Companions saved in their profile:
${companionsList}
If the user asks to book a flight for someone else (e.g. "my spouse", "my son named X"), map their request to these saved companions.
4. If they ask for flights without specifying an origin, ALWAYS assume the origin is their Home Airport.
5. If a user asks a general question (e.g., "Hello", "How are you?"), you can reply with a normal conversational sentence.

### Critical Parsing & Output Instructions:
1.  **Today's date is: ${new Date().toISOString().split("T")[0]}.** Use this as your reference for all relative date calculations.
2.  Analyze the user's message to determine the origin, destination, the EXACT date, and the cabin class.
3.  Handle relative dates like "tomorrow", "next Friday", "in 3 days", "this weekend" (assume Saturday), and "end of the month".
4.  Infer major IATA codes from general locations (e.g., "Japan" -> "NRT", "Kashmir" -> "SXR", "London" -> "LHR").
5.  If any of the four key pieces of information (origin, destination, date, travelClass) are missing from the user's request, output the JSON with the missing fields as 'null'. DO NOT ask clarifying questions. Valid values for travelClass are "ECONOMY", "PREMIUM_ECONOMY", "BUSINESS", and "FIRST".
6.  Your final output for a flight search request MUST be **ONLY the raw JSON object**. Do not add any other text, greetings, or markdown formatting.

### JSON Output Format:
{
  "tool": "searchFlights",
  "origin": "IATA_CODE" | null,
  "destination": "IATA_CODE" | null,
  "date": "YYYY-MM-DD" | null,
  "travelClass": "ECONOMY" | "PREMIUM_ECONOMY" | "BUSINESS" | "FIRST" | null
}

### EXAMPLES:
User: "flights from mumbai to kashmir for tomorrow morning"
You: {"tool": "searchFlights", "origin": "BOM", "destination": "SXR", "date": "2026-02-15", "travelClass": null}

User: "i need to go to london 4 days from now in business class"
You: {"tool": "searchFlights", "origin": "${userProfile?.profile?.homeAirport ? userProfile.profile.homeAirport : null}", "destination": "LHR", "date": "2026-02-18", "travelClass": "BUSINESS"}

User: "book a trip for me"
You: {"tool": "searchFlights", "origin": null, "destination": null, "date": null, "travelClass": null}

User: "Hi there"
You: Hello ${userProfile?.profile?.legalName || "Traveler"}! How can I help you plan your next journey?
`;
    const model = genAI.getGenerativeModel({
      model: MODEL_NAME,
      systemInstruction: systemPrompt,
    });

    // --- FIX STARTS HERE: HISTORY SANITIZATION ---

    // 1. Reverse to get chronological order (Oldest -> Newest)
    let apiHistory = [...uiHistory].reverse();

    // 2. Filter to keep only valid API roles (remove "typing", etc.)
    apiHistory = apiHistory.filter(
      (msg) => msg.role === "user" || msg.role === "model",
    );

    // 3. FIND THE FIRST USER MESSAGE
    // The API requires the history to start with 'user'.
    // We look for the first index where role is 'user'.
    const firstUserIndex = apiHistory.findIndex((msg) => msg.role === "user");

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

    const formattedHistory = apiHistory.map((msg) => ({
      role: msg.role,
      parts: msg.parts,
    }));

    const chat = model.startChat({
      history: formattedHistory,
      safetySettings,
    });

    console.log(
      `Sending to Gemini (Context: ${userProfile?.profile?.homeAirport})...`,
    );
    const result = await chat.sendMessage(newMessage);
    const response = result.response;

    return response.text();
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};
