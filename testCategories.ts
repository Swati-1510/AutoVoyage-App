import { collection, getDocs } from "firebase/firestore";
import * as fs from "fs";
import { db } from "./firebase/config";

async function inspectData() {
  const snapshot = await getDocs(collection(db, "destinations"));
  const items: any[] = [];
  snapshot.forEach((doc) => {
    const data = doc.data();
    items.push({
      title: data.title,
      category: data.category,
      highlights: data.highlights,
      description: data.description?.substring(0, 50) + "...",
    });
  });
  fs.writeFileSync("db_dump.json", JSON.stringify(items, null, 2));
  console.log("Wrote to db_dump.json");
}
inspectData();
