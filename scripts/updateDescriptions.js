const { initializeApp } = require("firebase/app");
const { getFirestore, collection, getDocs, doc, updateDoc } = require("firebase/firestore");

const firebaseConfig = {
  apiKey: "AIzaSyCamjzDRW6JBEFx8LYKjkg2kLuEdacF78Q",
  projectId: "autovoyageapp",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const GEMINI_API_KEY = "AIzaSyDYD3ry0ILPdRFjFNp-fQi_dQrMxDDX4NM";

async function run() {
  const destRef = collection(db, "destinations");
  const snap = await getDocs(destRef);
  
  for (const d of snap.docs) {
    const data = d.data();
    const title = data.title;
    
    // Skip if it already has a detailed description (prevent infinite overwrites)
    if (data.description && data.description.length > 50 && data.highlights && data.highlights.length > 0) {
      console.log(`Skipping ${title}, already has rich info.`);
      continue;
    }

    console.log(`Generating info for ${title}...`);
    try {
      const { GoogleGenerativeAI } = require("@google/generative-ai");
      const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
      const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

      const prompt = `You are a travel expert database filler. Provide a rich JSON object for the travel destination: ${title}.
It MUST strictly be valid JSON in this exact format, with no markdown formatting or backticks around it:
{
  "description": "A 3-sentence, highly engaging and vivid summary of why this destination is incredible to visit.",
  "highlights": ["highlight 1", "highlight 2", "highlight 3", "highlight 4"],
  "rating": 4.8
}`;

      const result = await model.generateContent(prompt);
      const text = result.response.text();
      
      let cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleanText);
      
      console.log(`Successfully generated for ${title}`);
      await updateDoc(doc(db, "destinations", d.id), {
        description: parsed.description,
        highlights: parsed.highlights,
        rating: parsed.rating || 4.5
      });
    } catch (e) {
      console.error(`Error for ${title}:`, e);
    }
    // Delay to respect API limits (15 RPM max on free tier = 4000ms per request minimum)
    await new Promise(r => setTimeout(r, 4500));
  }
  console.log("Database successfully updated with richer descriptions!");
  process.exit(0);
}

run();
