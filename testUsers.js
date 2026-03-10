const { initializeApp } = require('firebase/app');
const { getFirestore, collection, getDocs } = require('firebase/firestore');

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

async function checkUsers() {
    console.log("Fetching users...");
    const snap = await getDocs(collection(db, "users"));
    snap.forEach(doc => {
        console.log(`User ${doc.id}:`, doc.data());
    });
}
checkUsers().catch(console.error);
