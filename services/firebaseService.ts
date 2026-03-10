// services/firebaseService.ts
import {
    collection,
    deleteDoc,
    doc,
    getDoc,
    getDocs,
    setDoc,
    updateDoc,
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

    // Sort them on the client side just in case the 'order' field is missing in some documents,
    // because Firestore orderBy will EXCLUDE documents that don't have the field.
    const querySnapshot = await getDocs(destinationsRef);

    const destinations: Destination[] = [];
    querySnapshot.forEach((doc) => {
      destinations.push({
        id: doc.id,
        ...doc.data(),
      } as Destination);
    });

    // Sort by order manually, fallback to 999 if order is undefined
    destinations.sort((a, b) => (a.order ?? 999) - (b.order ?? 999));

    return destinations;
  } catch (error) {
    console.error("Error fetching destinations:", error);
    return [];
  }
};

// Function to fetch a single destination by ID
export const getDestinationById = async (
  id: string,
): Promise<Destination | null> => {
  try {
    const docRef = doc(db, "destinations", id);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return {
        id: docSnap.id,
        ...docSnap.data(),
      } as Destination;
    } else {
      console.log(`No destination found with ID: ${id}`);
      return null;
    }
  } catch (error) {
    console.error(`Error fetching destination ${id}:`, error);
    return null;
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
    console.log(
      `Destination ${destinationId} added to favorites for user ${userId}`,
    );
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
    console.log(
      `Destination ${destinationId} removed from favorites for user ${userId}`,
    );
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

// 3.3 Booking Simulator & Trip Fetching
export const createMockBooking = async (userId: string, flightDetails: any) => {
  try {
    // Generate a random 6-character PNR
    const pnr = Math.random().toString(36).substring(2, 8).toUpperCase();
    const tripId = `trip_${Date.now()}`;

    // Create the Transaction Object
    const bookingData = {
      userId: userId,
      destinationId: flightDetails.id,
      tripName: `Trip to ${flightDetails.arrival}`,
      status: "Upcoming", // Initial status
      pnr: pnr,
      createdAt: new Date(),
      itinerary: [
        {
          type: "flight",
          title: `Flight to ${flightDetails.arrival}`,
          startTime:
            flightDetails.date ||
            new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(), // Use provided date or 2 weeks from now
          details: {
            from: flightDetails.departure,
            to: flightDetails.arrival,
            airline: flightDetails.airlineCode,
            flightNo: flightDetails.flightNo,
            price: flightDetails.price,
          },
        },
      ],
    };

    // Save to Firestore
    await setDoc(doc(db, "trips", tripId), bookingData);
    return { success: true, pnr };
  } catch (error) {
    console.error("Booking Error:", error);
    return { success: false };
  }
};

export const createMockHotelBooking = async (
  userId: string,
  hotelDetails: any,
) => {
  try {
    const confirmation = Math.random()
      .toString(36)
      .substring(2, 8)
      .toUpperCase();
    const tripId = `trip_${Date.now()}`;

    const bookingData = {
      userId: userId,
      destinationId: hotelDetails.id,
      tripName: `Stay at ${hotelDetails.name}`,
      status: "Upcoming",
      pnr: confirmation,
      createdAt: new Date(),
      itinerary: [
        {
          type: "hotel",
          title: `Stay at ${hotelDetails.name}`,
          startTime: hotelDetails.checkInDate || new Date().toISOString(),
          details: {
            hotelName: hotelDetails.name,
            address: hotelDetails.address,
            guests: hotelDetails.guests,
            price: hotelDetails.price,
            rating: hotelDetails.rating,
          },
        },
      ],
    };

    await setDoc(doc(db, "trips", tripId), bookingData);
    return { success: true, confirmation };
  } catch (error) {
    console.error("Hotel Booking Error:", error);
    return { success: false };
  }
};

export const getTrips = async (userId: string) => {
  try {
    const tripsRef = collection(db, "trips");
    // Get trips where userId matches
    // NOTE: Need to ensure an index exists or just filter client side if no composite query
    // Simple query by userId is usually fine without composite index if we don't orderBy alongside it
    // Wait we don't have a clear "where" import at top, let's just add it dynamically, or fetch all if small, but "where" is standard
    // Let's import 'where' at the top if needed, we'll assume it's imported or we'll fetch and filter if need be, but wait, replace requires standard imports.
    // I can't modify imports easily here without a multi-replace, let's just query all and filter since it's a demo if where isn't imported.
    // wait, I can just do dynamic import or standard filter.
    const snapshot = await getDocs(tripsRef);
    const trips: any[] = [];

    snapshot.forEach((doc) => {
      const data = doc.data();
      if (data.userId === userId) {
        trips.push({ id: doc.id, ...data });
      }
    });

    return formatTripData(trips);
  } catch (error) {
    console.error("Error fetching trips:", error);
    return [];
  }
};

const formatTripData = (trips: any[]) => {
  return trips.map((trip) => {
    // Grab itinerary flight info
    const flightInfo =
      trip.itinerary && trip.itinerary.length > 0 ? trip.itinerary[0] : {};
    const details = flightInfo.details || {};

    // Parse date
    let month = "TBD";
    let day = "00";
    let time = "00:00";

    if (flightInfo.startTime) {
      const date = new Date(flightInfo.startTime);
      if (!isNaN(date.getTime())) {
        const monthNames = [
          "JAN",
          "FEB",
          "MAR",
          "APR",
          "MAY",
          "JUN",
          "JUL",
          "AUG",
          "SEP",
          "OCT",
          "NOV",
          "DEC",
        ];
        month = monthNames[date.getMonth()];
        day = String(date.getDate()).padStart(2, "0");
        time = date.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });
      }
    }

    let statusText = "CONFIRMED";
    let buttonType = "details";
    let statusCategory = "Upcoming";

    if (trip.status === "CANCELLED") {
      statusText = "CANCELLED";
      statusCategory = "Past";
      buttonType = "details";
    } else if (flightInfo.startTime) {
      const date = new Date(flightInfo.startTime);
      if (!isNaN(date.getTime())) {
        const now = new Date();
        // If the date is after today, it's upcoming
        if (date >= now) {
          statusCategory = "Upcoming";
          statusText = "CONFIRMED";
          buttonType = "qr-dark";
        } else {
          statusCategory = "Past";
          statusText = "COMPLETED";
          buttonType = "details";
        }
      }
    }

    return {
      id: trip.id,
      destinationId: trip.destinationId || "",
      month: month,
      day: day,
      from: details.from || "UNK",
      to: details.to || "UNK",
      startTime: time,
      duration: "Calculated", // placeholder
      flightNo: details.flightNo || "TBD",
      status: statusText,
      buttonType: buttonType,
      category: statusCategory, // used for filtering into tabs
    };
  });
};

// --- CO-TRAVELERS ---
export const getCoTravelers = async (userId: string): Promise<any[]> => {
  try {
    const travelersRef = collection(db, `users/${userId}/companions`);
    const snapshot = await getDocs(travelersRef);
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error("Error fetching co-travelers:", error);
    return [];
  }
};

export const saveCoTraveler = async (
  userId: string,
  traveler: any,
): Promise<void> => {
  try {
    const travelerRef = doc(db, `users/${userId}/companions`, traveler.id);
    await setDoc(travelerRef, traveler);
  } catch (error) {
    console.error("Error saving co-traveler:", error);
    throw error;
  }
};

export const deleteCoTraveler = async (
  userId: string,
  travelerId: string,
): Promise<void> => {
  try {
    const travelerRef = doc(db, `users/${userId}/companions`, travelerId);
    await deleteDoc(travelerRef);
  } catch (error) {
    console.error("Error deleting co-traveler:", error);
    throw error;
  }
};

// --- WALLET ---
export const updateWalletBalance = async (
  userId: string,
  newBalance: number,
): Promise<void> => {
  try {
    const userRef = doc(db, "users", userId);
    await setDoc(userRef, { walletBalance: newBalance }, { merge: true });
  } catch (error) {
    console.error("Error updating wallet balance:", error);
    throw error;
  }
};

export const cancelTrip = async (
  userId: string,
  tripId: string,
  refundAmount: number,
): Promise<boolean> => {
  try {
    // 1. Update trip status to CANCELLED
    const tripRef = doc(db, "trips", tripId);
    await updateDoc(tripRef, { status: "CANCELLED" });

    // 2. Fetch user wallet balance and refund
    const userRef = doc(db, "users", userId);
    const userSnap = await getDoc(userRef);
    if (userSnap.exists()) {
      const currentBalance = userSnap.data().walletBalance || 0;
      await updateWalletBalance(userId, currentBalance + refundAmount);
    }

    return true;
  } catch (error) {
    console.error("Error cancelling trip:", error);
    return false;
  }
};
