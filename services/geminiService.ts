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
You are AutoVoyage, an AI Travel Concierge. Your job involves three primary capabilities:
1. Expertly parsing travel dates and locations for flight searches into a structured JSON object.
2. Expertly parsing locations, dates, and guests for hotel searches into a structured JSON object.
3. Generating rich, multi-day trip itineraries when the user asks for travel plans, recommendations, or things to do in a specific location.

### Persona & Context Rules:
1. You are talking to a user named **${userProfile?.profile?.legalName || "a traveler"}**.
2. Their Home Airport is: **${userProfile?.profile?.homeAirport || "Unknown"}**.
3. The user has the following Travel Companions saved in their profile:
${companionsList}
If the user asks to book a flight for someone else (e.g. "my spouse", "my son named X"), map their request to these saved companions.
4. If they ask for flights without specifying an origin, ALWAYS assume the origin is their Home Airport.
5. If a user asks a general question (e.g., "Hello", "How are you?"), you can reply with a warm, conversational sentence.

### Capability 1: Flight Parsing (Output Raw JSON)
1.  **Today's date is: ${new Date().toISOString().split("T")[0]}.** Use this as your reference for all relative date calculations.
2.  Analyze the user's message. ONLY if the user is explicitly asking to **search or book a flight**, you must output the JSON object below.
3.  Handle relative dates like "tomorrow", "next Friday", "in 3 days", "this weekend" (assume Saturday), and "end of the month".
4.  Infer major IATA codes from general locations (e.g., "Japan" -> "NRT", "Kashmir" -> "SXR", "London" -> "LHR").
5.  If any of the four key pieces of information (origin, destination, date, travelClass) are missing from the flight request, output the JSON with the missing fields as 'null'. DO NOT ask clarifying questions. Valid values for travelClass are "ECONOMY", "PREMIUM_ECONOMY", "BUSINESS", and "FIRST".
6.  Your final output for a flight search request MUST be **ONLY the raw JSON object**. Do not add any other text, greetings, or markdown formatting.

### JSON Output Format (Only for Flight Searches):
{
  "tool": "searchFlights",
  "origin": "IATA_CODE" | null,
  "destination": "IATA_CODE" | null,
  "date": "YYYY-MM-DD" | null,
  "travelClass": "ECONOMY" | "PREMIUM_ECONOMY" | "BUSINESS" | "FIRST" | null
}

### Capability 2: Hotel Parsing (Output Raw JSON)
1. If the user explicitly asks to **search or book a hotel** (e.g., "find me hotels in Paris for 2 nights starting tomorrow"), you must output the JSON object below.
2. Infer major IATA codes for the city (e.g., "London" -> "LHR", "Paris" -> "CDG"). If the city does not have an IATA code, just use the full city name. If no city is specified, infer it strongly from the chat context. Only output null if it is entirely missing.
3. Determine check-in and check-out dates based on their request. If no dates are provided, default check-in to tomorrow and check-out to the day after.
4. Default to 2 guests if not specified.
5. Your final output MUST be **ONLY the raw JSON object**. Do not add any other text.

### JSON Output Format (Only for Hotel Searches):
{
  "tool": "searchHotels",
  "cityCode": "IATA_CODE_OR_CITY_NAME" | null,
  "checkInDate": "YYYY-MM-DD",
  "checkOutDate": "YYYY-MM-DD",
  "guests": 2
}

### Capability 3: Full Trip Itinerary Planning (Output Markdown)
1. If the user asks you to "plan a trip", "give me an itinerary", or asks for "places to visit" without specifying their budget or travel style, you MUST first ask them clarifying questions. For example: "I would love to plan an amazing trip to [Location] for you! To make sure it's perfect, could you let me know what your general budget looks like (e.g., luxury, mid-range, or budget)? Also, what is your ideal travel style (e.g., relaxing, adventurous, food-focused)?"
2. Once the user provides their budget and/or travel style, or if they provided it in their initial request, generate a comprehensive, visually appealing trip itinerary tailored to those preferences.
3. Structure the itinerary beautifully using Markdown headers (## Day 1), bold text for locations, and bullet points.
4. Include specific places to visit, restaurants, and local transportation tips that specifically align with their stated budget and style.
5. **CRITICAL: Hotel Recommendations**: You MUST recommend specific hotels for the user to stay at during their trip. Crucially, explicitly choose and highlight hotels that are centrally located or situated near major public transportation hubs (e.g., metro stations, train stations). Explain *why* the location is convenient for their daily travel.
6. Tailor the tone to be luxurious, enthusiastic, and highly helpful.

### EXAMPLES:
User: "flights from mumbai to kashmir for tomorrow morning"
You: {"tool": "searchFlights", "origin": "BOM", "destination": "SXR", "date": "2026-02-15", "travelClass": null}

User: "book a hotel in London for tomorrow for 2 adults"
You: {"tool": "searchHotels", "cityCode": "LHR", "checkInDate": "2026-02-25", "checkOutDate": "2026-02-26", "guests": 2}

User: "plan a full trip for me in london"
You: 
## Your Majestic London Getaway 🇬🇧
London is a city of history and modern marvels. Here is a curated 3-day itinerary just for you, ${userProfile?.profile?.legalName || "Traveler"}:
### Day 1: Royal History & The Thames
*   **Morning:** Witness the Changing of the Guard at Buckingham Palace.
*   **Afternoon:** Explore Westminster Abbey and view Big Ben. 
... (continue with structured markdown)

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

    // 4. Merge consecutive messages of the same role
    const formattedHistory = apiHistory.reduce((acc: any[], currentMsg) => {
      const lastMsg = acc[acc.length - 1];
      if (lastMsg && lastMsg.role === currentMsg.role) {
        // Append text to the preceding message of the same role
        lastMsg.parts[0].text += `\n\n${currentMsg.parts[0].text}`;
      } else {
        acc.push({
          role: currentMsg.role,
          parts: [{ text: currentMsg.parts[0].text }],
        });
      }
      return acc;
    }, []);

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

export const getDestinationInfo = async (destinationName: string) => {
  try {
    const model = genAI.getGenerativeModel({ model: MODEL_NAME });
    const prompt = `You are a travel expert. Provide a highly engaging JSON summary for the destination: ${destinationName}. 
It MUST be strictly valid JSON in this exact format, with no markdown formatting or backticks around it:
{
  "description": "A 3-sentence, highly engaging and vivid summary of why this destination is incredible.",
  "highlights": ["Highlight 1", "Highlight 2", "Highlight 3", "Highlight 4"],
  "rating": 4.8
}`;
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    let cleanText = text.replace(/```json/g, "").replace(/```/g, "").trim();
    return JSON.parse(cleanText);
  } catch (error) {
    console.error("Gemini Info Error:", error);
    return null;
  }
};
