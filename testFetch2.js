const { initializeApp } = require('firebase/app');
const { getFirestore, collection, getDocs, query, orderBy } = require('firebase/firestore');

const firebaseConfig = {
    apiKey: "AIzaSyCamjzDRW6JBEFx8LYKjkg2kLuEdacF78Q",
    authDomain: "autovoyageapp.firebaseapp.com",
    projectId: "autovoyageapp",
    storageBucket: "autovoyageapp.appspot.com",
    messagingSenderId: "309635782435",
    appId: "1:309635782435:web:93572ccb841525e68a9e96",
    measurementId: "G-2TTPNMZGFT"
};
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function checkDestinations() {
    console.log("Fetching without orderBy:");
    const snap1 = await getDocs(collection(db, "destinations"));
    console.log(`Found ${snap1.size} documents.`);
    if (snap1.size > 0) {
        console.log("Sample doc fields:", Object.keys(snap1.docs[0].data()));
    }

    console.log("\nFetching with orderBy('order', 'asc'):");
    try {
        const snap2 = await getDocs(query(collection(db, "destinations"), orderBy("order", "asc")));
        console.log(`Found ${snap2.size} documents.`);
    } catch (e) {
        console.error("Error with orderBy:", e.message);
    }
}
checkDestinations();
