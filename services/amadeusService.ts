import { AMADEUS_CLIENT_ID, AMADEUS_CLIENT_SECRET } from '../env';

const BASE_URL = 'https://test.api.amadeus.com';
let accessToken: string | null = null;

// 1. Authenticate with Amadeus (Get Token)
const getAuthToken = async () => {
  const formData = new URLSearchParams();
  formData.append('grant_type', 'client_credentials');
  formData.append('client_id', AMADEUS_CLIENT_ID);
  formData.append('client_secret', AMADEUS_CLIENT_SECRET);

  try {
    const response = await fetch(`${BASE_URL}/v1/security/oauth2/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: formData.toString()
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
  // Simple algorithm: Sort by price, take top 3
  const sorted = rawFlights.sort((a, b) => parseFloat(a.price.total) - parseFloat(b.price.total));
  
  return sorted.slice(0, 3).map(flight => {
    const itinerary = flight.itineraries[0];
    const segments = itinerary.segments;
    
    // FIX: Get the first segment for departure, and the LAST segment for arrival
    const firstSegment = segments[0];
    const lastSegment = segments[segments.length - 1];

    return {
      id: flight.id,
      airlineCode: flight.validatingAirlineCodes[0],
      // Combine carrier code with flight number
      flightNo: `${firstSegment.carrierCode}-${firstSegment.number}`,
      
      // Departure info comes from the start
      departure: firstSegment.departure.iataCode,
      time: firstSegment.departure.at.split('T')[1].substring(0, 5),
      
      // FIX: Arrival info comes from the END of the trip
      arrival: lastSegment.arrival.iataCode, 
      
      // Duration is for the whole trip
      duration: itinerary.duration.replace('PT', '').toLowerCase(),
      
      price: `₹${Math.round(parseFloat(flight.price.total) * 90)}` // EUR to INR
    };
  });
};

// 3.1 The Search Engine
export const searchFlights = async (origin: string, destination: string, date: string) => {
  if (!accessToken) await getAuthToken();

  const url = `${BASE_URL}/v2/shopping/flight-offers?originLocationCode=${origin}&destinationLocationCode=${destination}&departureDate=${date}&adults=1&max=10`;

  try {
    let response = await fetch(url, {
      headers: { 'Authorization': `Bearer ${accessToken}` }
    });

    if (response.status === 401) {
      // Token expired, refresh and retry once
      await getAuthToken();
      response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${accessToken}` }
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