const { initializeApp } = require("firebase/app");
const { getFirestore, collection, getDocs, doc, updateDoc } = require("firebase/firestore");

const firebaseConfig = {
  apiKey: "AIzaSyCamjzDRW6JBEFx8LYKjkg2kLuEdacF78Q",
  projectId: "autovoyageapp",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const IMAGE_MAP = {
  Paris: "https://images.pexels.com/photos/1850619/pexels-photo-1850619.jpeg?auto=compress&cs=tinysrgb&w=600",
  Dubai: "https://images.pexels.com/photos/162031/dubai-tower-arab-khalifa-162031.jpeg?auto=compress&cs=tinysrgb&w=600",
  Tokyo: "https://images.pexels.com/photos/2506923/pexels-photo-2506923.jpeg?auto=compress&cs=tinysrgb&w=600",
  London: "https://images.pexels.com/photos/427679/pexels-photo-427679.jpeg?auto=compress&cs=tinysrgb&w=600",
  Maldives: "https://images.pexels.com/photos/3601425/pexels-photo-3601425.jpeg?auto=compress&cs=tinysrgb&w=600",
  "New York": "https://images.pexels.com/photos/2224861/pexels-photo-2224861.jpeg?auto=compress&cs=tinysrgb&w=600",
  Bali: "https://images.pexels.com/photos/2166553/pexels-photo-2166553.jpeg?auto=compress&cs=tinysrgb&w=600",
  Santorini: "https://images.pexels.com/photos/1010657/pexels-photo-1010657.jpeg?auto=compress&cs=tinysrgb&w=600",
  Singapore: "https://images.pexels.com/photos/777059/pexels-photo-777059.jpeg?auto=compress&cs=tinysrgb&w=600",
  Thailand: "https://images.pexels.com/photos/1682748/pexels-photo-1682748.jpeg?auto=compress&cs=tinysrgb&w=600",
  Vietnam: "https://images.pexels.com/photos/1682691/pexels-photo-1682691.jpeg?auto=compress&cs=tinysrgb&w=600",
  Turkey: "https://images.pexels.com/photos/2048865/pexels-photo-2048865.jpeg?auto=compress&cs=tinysrgb&w=600",
  "Sri Lanka": "https://images.pexels.com/photos/3408744/pexels-photo-3408744.jpeg?auto=compress&cs=tinysrgb&w=600",
  Switzerland: "https://images.pexels.com/photos/1287145/pexels-photo-1287145.jpeg?auto=compress&cs=tinysrgb&w=600",
  Goa: "https://images.pexels.com/photos/4429390/pexels-photo-4429390.jpeg?auto=compress&cs=tinysrgb&w=600",
  Lonavala: "https://images.pexels.com/photos/1365425/pexels-photo-1365425.jpeg?auto=compress&cs=tinysrgb&w=600",
  Coorg: "https://images.pexels.com/photos/147411/italy-mountains-dawn-daybreak-147411.jpeg?auto=compress&cs=tinysrgb&w=600",
  Jaipur: "https://images.pexels.com/photos/3581368/pexels-photo-3581368.jpeg?auto=compress&cs=tinysrgb&w=600",
  Udaipur: "https://images.pexels.com/photos/15893948/pexels-photo-15893948.jpeg?auto=compress&cs=tinysrgb&w=600",
  Rishikesh: "https://images.pexels.com/photos/15960216/pexels-photo-15960216.jpeg?auto=compress&cs=tinysrgb&w=600",
};

const DEFAULT_IMAGE = "https://images.pexels.com/photos/3278215/pexels-photo-3278215.jpeg?auto=compress&cs=tinysrgb&w=600";

async function run() {
  const destRef = collection(db, "destinations");
  const snap = await getDocs(destRef);
  
  for (const d of snap.docs) {
    const data = d.data();
    const title = data.title || "";
    
    let bestImage = DEFAULT_IMAGE;
    const keys = Object.keys(IMAGE_MAP);
    for (const key of keys) {
      if (title.toLowerCase().includes(key.toLowerCase())) {
        bestImage = IMAGE_MAP[key];
        break;
      }
    }

    console.log(`Reverting ${title} to Pexels image...`);
    await updateDoc(doc(db, "destinations", d.id), {
      image: bestImage
    });
  }
  console.log("Database images reverted to Pexels exclusively!");
  process.exit(0);
}

run();
