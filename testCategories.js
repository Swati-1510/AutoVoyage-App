const { initializeApp } = require('firebase/app');
const { getFirestore, collection, getDocs } = require('firebase/firestore');
const fs = require('fs');
const envContent = fs.readFileSync('./env.ts', 'utf8');
const apiKey = envContent.match(/FIREBASE_API_KEY\s*=\s*['"]([^'"]+)['"]/)[1];
const projectId = envContent.match(/FIREBASE_PROJECT_ID\s*=\s*['"]([^'"]+)['"]/)[1];

const firebaseConfig = { apiKey, projectId };
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function getCategories() {
    const snapshot = await getDocs(collection(db, "destinations"));
    const categories = new Set();
    snapshot.forEach(doc => {
        categories.add(doc.data().category);
    });
    console.log("Categories in DB:", Array.from(categories));
}
getCategories();
