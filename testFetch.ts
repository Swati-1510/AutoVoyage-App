import { getAllDestinations } from "./services/firebaseService";

async function testFetch() {
  console.log("Fetching destinations...");
  const dests = await getAllDestinations();
  console.log(dests);
}

testFetch();
