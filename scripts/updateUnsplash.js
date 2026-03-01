const { initializeApp } = require("firebase/app");
const { getFirestore, collection, getDocs, doc, updateDoc } = require("firebase/firestore");

const firebaseConfig = {
  apiKey: "AIzaSyCamjzDRW6JBEFx8LYKjkg2kLuEdacF78Q",
  projectId: "autovoyageapp",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const UNSPLASH_ACCESS_KEY = "xBmr9M9Ot1zP-iqssySICHuYUXtWgQcZqCpEMQOJoAQ";

async function run() {
  const destRef = collection(db, "destinations");
  const snap = await getDocs(destRef);
  
  for (const d of snap.docs) {
    const data = d.data();
    const title = data.title || "Travel";
    
    // Skip if it already has a valid modern Unsplash image
    if (data.image && data.image.includes("images.unsplash.com")) {
      console.log(`Skipping ${title}, already has valid modern Unsplash image.`);
      continue;
    }

    console.log(`Fetching image for ${title}...`);
    try {
      const res = await fetch(`https://api.unsplash.com/search/photos?page=1&query=${encodeURIComponent(title)} travel scenic&client_id=${UNSPLASH_ACCESS_KEY}&orientation=portrait&per_page=1`);
      const json = await res.json();
      
      if (json.results && json.results.length > 0) {
        const imageUrl = json.results[0].urls.regular;
        console.log(`Found image for ${title}: ${imageUrl}`);
        await updateDoc(doc(db, "destinations", d.id), {
          image: imageUrl
        });
      } else {
        console.log(`No Unsplash image found for ${title}.`);
      }
    } catch (e) {
      console.error(`Error for ${title}:`, e);
    }
    // Delay to avoid hitting rate limits too fast
    await new Promise(r => setTimeout(r, 600));
  }
  console.log("Database successfully updated with Unsplash images!");
  process.exit(0);
}

run();
