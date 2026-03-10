const { initializeApp } = require('firebase/app');
const { getAuth, signInWithEmailAndPassword } = require('firebase/auth');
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
const auth = getAuth(app);
const db = getFirestore(app);

// Use a hardcoded email and password that the user might have used, or create one.
// We can just try creating a temporary user to test the rules.
const { createUserWithEmailAndPassword } = require('firebase/auth');

async function testAuthRead() {
    let userCredential;
    try {
        console.log("Trying to sign in with temp account...");
        userCredential = await signInWithEmailAndPassword(auth, "test2026@test.com", "password123");
    } catch (e) {
        console.log("Creating temp account...");
        userCredential = await createUserWithEmailAndPassword(auth, "test2026@test.com", "password123");
    }

    console.log("Logged in as:", userCredential.user.uid);
    console.log("Fetching destinations while authenticated...");

    try {
        const snap = await getDocs(collection(db, "destinations"));
        console.log(`Found ${snap.size} destinations.`);
    } catch (e) {
        console.error("Error reading destinations:");
        console.error(e);
    }

    console.log("Fetching users while authenticated...");
    try {
        const snap2 = await getDocs(collection(db, "users"));
        console.log(`Found ${snap2.size} users.`);
    } catch (e) {
        console.error("Error reading users:");
        console.error(e);
    }

    process.exit(0);
}

testAuthRead();
