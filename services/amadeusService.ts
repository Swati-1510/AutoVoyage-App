import { AMADEUS_CLIENT_ID, AMADEUS_CLIENT_SECRET } from "../env";

const BASE_URL = "https://test.api.amadeus.com";
let accessToken: string | null = null;

// 1. Authenticate with Amadeus (Get Token)
const getAuthToken = async () => {
  const formData = new URLSearchParams();
  formData.append("grant_type", "client_credentials");
  formData.append("client_id", AMADEUS_CLIENT_ID);
  formData.append("client_secret", AMADEUS_CLIENT_SECRET);

  // A helper dictionary to map Airline IATA codes to full names

  try {
    const response = await fetch(`${BASE_URL}/v1/security/oauth2/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: formData.toString(),
    });
    const data = await response.json();
    accessToken = data.access_token;
    return accessToken;
  } catch (error) {
    console.error("Amadeus Auth Error:", error);
    return null;
  }
};

// 3.2 The Filtering Algorithm (Helper)
const filterBestFlights = (rawFlights: any[]) => {
  const sorted = rawFlights.sort(
    (a, b) => parseFloat(a.price.total) - parseFloat(b.price.total),
  );

  return sorted.slice(0, 3).map((flight) => {
    const itinerary = flight.itineraries[0];
    const segments = itinerary.segments;
    const firstSegment = segments[0];
    const lastSegment = segments[segments.length - 1];

    const fareDetails = flight.travelerPricings[0].fareDetailsBySegment[0];
    const airlineNameMap: Record<string, string> = {
      AI: "Air India",
      "6E": "IndiGo",
      UK: "Vistara",
      SG: "SpiceJet",
      G8: "Go First",
      BA: "British Airways",
      VS: "Virgin Atlantic",
      UL: "SriLankan Airlines",
      GP: "APG Airlines", // Placeholder for less common ones
      VZ: "Thai Vietjet Air",
    };

    return {
      id: flight.id,
      // Get full airline name from our map, or use the code as a fallback
      airlineName:
        airlineNameMap[firstSegment.carrierCode] || firstSegment.carrierCode,
      airlineCode: firstSegment.carrierCode,
      flightNo: `${firstSegment.carrierCode}-${firstSegment.number}`,

      departure: firstSegment.departure.iataCode,
      departureTime: firstSegment.departure.at.split("T")[1].substring(0, 5),
      date: firstSegment.departure.at, // Capture the full datetime for bookings

      arrival: lastSegment.arrival.iataCode,
      arrivalTime: lastSegment.arrival.at.split("T")[1].substring(0, 5),

      duration: itinerary.duration.replace("PT", "").toLowerCase(),

      // Get class and stops
      cabinClass: fareDetails.cabin.replace(/_/g, " "), // e.g., 'ECONOMY', 'BUSINESS'
      numberOfStops: segments.length - 1,

      price: `₹${Math.round(parseFloat(flight.price.total) * 90)}`,
    };
  });
};

// 3.1 The Search Engine
export const searchFlights = async (
  origin: string,
  destination: string,
  date: string,
  travelClass: string,
) => {
  if (!accessToken) await getAuthToken();

  const url = `${BASE_URL}/v2/shopping/flight-offers?originLocationCode=${origin}&destinationLocationCode=${destination}&departureDate=${date}&travelClass=${travelClass}&adults=1&max=10`;

  try {
    let response = await fetch(url, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (response.status === 401) {
      // Token expired, refresh and retry once
      await getAuthToken();
      response = await fetch(url, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
    }

    const data = await response.json();
    if (!data.data) return [];

    // Run the Filtering Algorithm
    return filterBestFlights(data.data);
  } catch (error) {
    console.error("Flight Search Error:", error);
    return [];
  }
};

// 4. Hotel Search Engine
export const searchHotels = async (
  cityCode: string,
  checkInDate: string,
  checkOutDate: string,
  guests: number,
) => {
  if (!accessToken) await getAuthToken();

  try {
    // Step 1: Get Hotel IDs for the given city
    const hotelListUrl = `${BASE_URL}/v1/reference-data/locations/hotels/by-city?cityCode=${cityCode}&radius=5&radiusUnit=KM`;
    let listResponse = await fetch(hotelListUrl, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (listResponse.status === 401) {
      // Token expired, refresh and retry once
      await getAuthToken();
      listResponse = await fetch(hotelListUrl, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
    }

    const listData = await listResponse.json();
    if (!listData.data || listData.data.length === 0) {
      console.warn(
        `Amadeus API returned 0 hotels for ${cityCode}. Using fallback data.`,
      );
      return fallbackHotels(cityCode, guests, checkInDate, checkOutDate);
    }

    // Extract up to 5 hotel IDs to keep requests manageable
    const hotelsToCheck = listData.data.slice(0, 5);

    // Step 2: Get Offers for those Hotel IDs individually (to avoid test-environment batch failures)
    // Promise.allSettled allows some to fail (e.g., 400 Invalid Property Code) while others succeed
    const offerPromises = hotelsToCheck.map((hotel: any) => {
      const offersUrl = `${BASE_URL}/v3/shopping/hotel-offers?hotelIds=${hotel.hotelId}&checkInDate=${checkInDate}&checkOutDate=${checkOutDate}&adults=${guests}&currency=INR`;
      return fetch(offersUrl, {
        headers: { Authorization: `Bearer ${accessToken}` },
      }).then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      });
    });

    const offerResults = await Promise.allSettled(offerPromises);

    const validHotels: any[] = [];

    // Step 3: Format the response
    offerResults.forEach((result, index) => {
      if (
        result.status === "fulfilled" &&
        result.value.data &&
        result.value.data.length > 0
      ) {
        const hotelData = result.value.data[0]; // first hotel returned
        const offer =
          hotelData.offers && hotelData.offers.length > 0
            ? hotelData.offers[0]
            : null;

        const formatTitleCase = (str: string) =>
          str.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());

        validHotels.push({
          id: hotelData.hotel.hotelId,
          name: formatTitleCase(hotelData.hotel.name),
          price: offer
            ? `₹${Math.round(parseFloat(offer.price.total) * 90)}`
            : "N/A",
          address: hotelData.hotel.address
            ? `${hotelData.hotel.address.cityName || cityCode}`
            : cityCode,
          rating: hotelData.hotel.rating
            ? `${hotelData.hotel.rating} stars`
            : "Unrated",
          guests: offer?.guests?.adults || guests,
          checkInDate: offer?.checkInDate || checkInDate,
          checkOutDate: offer?.checkOutDate || checkOutDate,
        });
      } else if (
        result.status === "fulfilled" &&
        (!result.value.data || result.value.data.length === 0)
      ) {
        // Provide fallback if the property exists but has no active offers
        validHotels.push({
          id: hotelsToCheck[index].hotelId,
          name: hotelsToCheck[index].name,
          price: "Sold Out / No Offers",
          address: cityCode,
          rating: "Unrated",
          guests: guests,
          checkInDate: checkInDate,
          checkOutDate: checkOutDate,
        });
      }
    });

    if (validHotels.length === 0) {
      console.warn(
        `Amadeus API returned 0 valid hotel offers for ${cityCode}. Using fallback data.`,
      );
      return fallbackHotels(cityCode, guests, checkInDate, checkOutDate);
    }

    return validHotels;
  } catch (error) {
    console.error("Hotel Search Error:", error);
    return fallbackHotels(cityCode, guests, checkInDate, checkOutDate);
  }
};

// Regional realistic fallbacks
const popularHotels: Record<string, string[]> = {
  bal: ["The St. Regis Bali Resort", "W Bali - Seminyak", "AYANA Resort Bali"],
  dps: ["The St. Regis Bali Resort", "W Bali - Seminyak", "AYANA Resort Bali"], // Bali
  dxb: ["Burj Al Arab Jumeirah", "Atlantis, The Palm", "Armani Hotel Dubai"], // Dubai
  lhr: ["The Ritz London", "The Savoy", "Shangri-La The Shard"], // London
  lon: ["The Ritz London", "The Savoy", "Shangri-La The Shard"],
  par: ["The Ritz Paris", "Four Seasons Hotel George V", "Le Meurice"], // Paris
  cdg: ["The Ritz Paris", "Four Seasons Hotel George V", "Le Meurice"],
  sin: ["Marina Bay Sands", "Raffles Hotel", "The Fullerton Hotel"], // Singapore
  nyc: ["The Plaza", "The Ritz-Carlton New York", "The St. Regis New York"],
  jfk: ["The Plaza", "The Ritz-Carlton New York", "The St. Regis New York"],
  tok: ["Aman Tokyo", "The Peninsula Tokyo", "Mandarin Oriental"],
  hnd: ["Aman Tokyo", "The Peninsula Tokyo", "Mandarin Oriental"],
  bom: ["The Taj Mahal Palace", "The Oberoi", "Trident Nariman Point"], // Mumbai
  del: ["The Leela Palace", "The Taj Mahal Hotel", "The Roseate"], // Delhi
  rom: ["Hotel Eden", "Hassler Roma", "Rome Cavalieri"], // Rome
  fco: ["Hotel Eden", "Hassler Roma", "Rome Cavalieri"],
};

// Generic name generators for other cities
const genericPrefixes = ["The Grand", "Royal", "Oasis", "Luxe", "Nova", "Aura"];
const genericSuffixes = ["Plaza", "Resort & Spa", "Palace", "Boutique Hotel", "Retreat"];

// Helper for generating fallback hotels since Amadeus Test API lacks inventory
const fallbackHotels = (
  cityCode: string,
  guests: number,
  checkInDate: string,
  checkOutDate: string,
) => {
  const cityName = cityCode.charAt(0).toUpperCase() + cityCode.slice(1).toLowerCase();
  const searchKey = cityCode.toLowerCase().substring(0, 3);
  
  // Use realistic manual list if it matches a popular city, otherwise generate dynamic names
  const hotelNames = popularHotels[searchKey] || [
    `${genericPrefixes[Math.floor(Math.random() * genericPrefixes.length)]} ${cityName} ${genericSuffixes[0]}`,
    `${cityName} ${genericSuffixes[1]}`,
    `${genericPrefixes[Math.floor(Math.random() * genericPrefixes.length)]} ${genericSuffixes[3]}, ${cityName}`,
  ];

  return [
    {
      id: `MOCK-${cityCode}-1`,
      name: hotelNames[0],
      price: `₹${Math.floor(Math.random() * 5000) + 7000}`,
      address: `Luxury Avenue, ${cityName}`,
      rating: "5 stars",
      guests: guests,
      checkInDate: checkInDate,
      checkOutDate: checkOutDate,
    },
    {
      id: `MOCK-${cityCode}-2`,
      name: hotelNames[1],
      price: `₹${Math.floor(Math.random() * 3000) + 4000}`,
      address: `Downtown District, ${cityName}`,
      rating: "4 stars",
      guests: guests,
      checkInDate: checkInDate,
      checkOutDate: checkOutDate,
    },
    {
      id: `MOCK-${cityCode}-3`,
      name: hotelNames[2],
      price: `₹${Math.floor(Math.random() * 2000) + 2500}`,
      address: `City Center, ${cityName}`,
      rating: "4 stars",
      guests: guests,
      checkInDate: checkInDate,
      checkOutDate: checkOutDate,
    },
  ];
};
