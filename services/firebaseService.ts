// services/firebaseService.ts
import {
  collection,
  getDocs,
  orderBy,
  query,
  doc,
  setDoc,
  deleteDoc,
  getDoc,
} from "firebase/firestore";
import { db } from "../firebase/config";

export interface Destination {
  id: string;
  title: string;
  image: string;
  category: string;
  order: number;
  description?: string;
  rating?: number;
  highlights?: string[];
  details: {
    price?: string;
    flight?: string;
    nights?: string;
    cost?: string;
    travelTime?: string;
  };
}

// Function to fetch all destinations
export const getAllDestinations = async (): Promise<Destination[]> => {
  try {
    // This looks for the 'destinations' collection you created with Python
    const destinationsRef = collection(db, "destinations");

    // Sort them by 'order' so Paris stays #1, Dubai #2, etc.
    const q = query(destinationsRef, orderBy("order", "asc"));

    const querySnapshot = await getDocs(q);

    const destinations: Destination[] = [];
    querySnapshot.forEach((doc) => {
      destinations.push({
        id: doc.id,
        ...doc.data(),
      } as Destination);
    });

    return destinations;
  } catch (error) {
    console.error("Error fetching destinations:", error);
    return [];
  }
};

// Function to add a destination to user's favorites
export const addFavorite = async (
  userId: string,
  destinationId: string,
): Promise<void> => {
  try {
    const favoriteRef = doc(db, `users/${userId}/favorites/${destinationId}`);
    await setDoc(favoriteRef, {
      destinationId,
      favoritedAt: new Date().toISOString(),
    });
    console.log(`Destination ${destinationId} added to favorites for user ${userId}`);
  } catch (error) {
    console.error("Error adding favorite:", error);
    throw error;
  }
};

// Function to remove a destination from user's favorites
export const removeFavorite = async (
  userId: string,
  destinationId: string,
): Promise<void> => {
  try {
    const favoriteRef = doc(db, `users/${userId}/favorites/${destinationId}`);
    await deleteDoc(favoriteRef);
    console.log(`Destination ${destinationId} removed from favorites for user ${userId}`);
  } catch (error) {
    console.error("Error removing favorite:", error);
    throw error;
  }
};

// Function to check if a destination is favorited by the user
export const isFavorite = async (
  userId: string,
  destinationId: string,
): Promise<boolean> => {
  try {
    const favoriteRef = doc(db, `users/${userId}/favorites/${destinationId}`);
    const docSnap = await getDoc(favoriteRef);
    return docSnap.exists();
  } catch (error) {
    console.error("Error checking favorite status:", error);
    return false;
  }
};

// Function to get all favorited destination IDs for a user
export const getFavoriteDestinationIds = async (
  userId: string,
): Promise<string[]> => {
  try {
    const favoritesRef = collection(db, `users/${userId}/favorites`);
    const querySnapshot = await getDocs(favoritesRef);
    const favoriteIds: string[] = [];
    querySnapshot.forEach((doc) => {
      favoriteIds.push(doc.id);
    });
    return favoriteIds;
  } catch (error) {
    console.error("Error fetching favorite destination IDs:", error);
    return [];
  }
};

// Function to get full details of all favorited destinations for a user
export const getFavoritedDestinations = async (
  userId: string,
): Promise<Destination[]> => {
  try {
    const favoriteIds = await getFavoriteDestinationIds(userId);
    if (favoriteIds.length === 0) {
      return [];
    }

    const allDestinations = await getAllDestinations();
    const favoritedDestinations = allDestinations.filter((dest) =>
      favoriteIds.includes(dest.id),
    );

    return favoritedDestinations;
  } catch (error) {
    console.error("Error fetching favorited destinations:", error);
    return [];
  }
};

// 3.3 Booking Simulator
export const createMockBooking = async (userId: string, flightDetails: any) => {
  try {
    // Generate a random 6-character PNR
    const pnr = Math.random().toString(36).substring(2, 8).toUpperCase();
    const tripId = `trip_${Date.now()}`;

    // Create the Transaction Object
    const bookingData = {
      userId: userId,
      tripName: `Trip to ${flightDetails.arrival}`,
      status: 'Upcoming', // Initial status
      pnr: pnr,
      createdAt: new Date(),
      itinerary: [
        {
          type: 'flight',
          title: `Flight to ${flightDetails.arrival}`,
          startTime: new Date().toISOString(), // In real app, use actual flight date
          details: {
            from: flightDetails.departure,
            to: flightDetails.arrival,
            airline: flightDetails.airlineCode,
            flightNo: flightDetails.flightNo,
            price: flightDetails.price
          }
        }
      ]
    };

    // Save to Firestore
    await setDoc(doc(db, 'trips', tripId), bookingData);
    return { success: true, pnr };

  } catch (error) {
    console.error("Booking Error:", error);
    return { success: false };
  }
};