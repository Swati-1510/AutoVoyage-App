import { AMADEUS_CLIENT_ID, AMADEUS_CLIENT_SECRET } from "./env";

const BASE_URL = "https://test.api.amadeus.com";

const testAmadeus = async () => {
  console.log("Fetching token...");
  const formData = new URLSearchParams();
  formData.append("grant_type", "client_credentials");
  formData.append("client_id", AMADEUS_CLIENT_ID);
  formData.append("client_secret", AMADEUS_CLIENT_SECRET);

  const tokenRes = await fetch(`${BASE_URL}/v1/security/oauth2/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: formData.toString(),
  });
  const tokenData = await tokenRes.json();
  const token = tokenData.access_token;
  console.log("Token:", token ? "Success" : "Failed");

  const testCities = ["SLV", "DEL", "BOM", "LON", "PAR"];

  for (const city of testCities) {
    console.log(`\nTesting City Code: ${city}`);
    const url = `${BASE_URL}/v1/reference-data/locations/hotels/by-city?cityCode=${city}`;
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (data.data) {
      console.log(`Found ${data.data.length} hotels in ${city}`);
    } else {
      console.log(`Failed to fetch hotels for ${city}:`, data);
    }
  }
};

testAmadeus();
