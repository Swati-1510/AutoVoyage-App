const fetch = require('node-fetch') || global.fetch;
const fs = require('fs');
const envContent = fs.readFileSync('./env.ts', 'utf8');
const id = envContent.match(/AMADEUS_CLIENT_ID\s*=\s*['"]([^'"]+)['"]/)[1];
const secret = envContent.match(/AMADEUS_CLIENT_SECRET\s*=\s*['"]([^'"]+)['"]/)[1];
const BASE_URL = "https://test.api.amadeus.com";

const testAmadeus = async () => {
    const formData = new URLSearchParams();
    formData.append("grant_type", "client_credentials");
    formData.append("client_id", id);
    formData.append("client_secret", secret);
    const tokenRes = await fetch(`${BASE_URL}/v1/security/oauth2/token`, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: formData.toString() });
    const token = (await tokenRes.json()).access_token;

    const city = "SLV";
    const url = `${BASE_URL}/v1/reference-data/locations/hotels/by-city?cityCode=${city}`;
    const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    const data = await res.json();
    const rawIds = data.data.slice(0, 5).map(h => h.hotelId);
    const checkInDate = "2026-02-26";
    const checkOutDate = "2026-02-27";

    // try single
    let offersUrl = `${BASE_URL}/v3/shopping/hotel-offers?hotelIds=${rawIds[0]}&checkInDate=${checkInDate}&checkOutDate=${checkOutDate}&adults=2&currency=INR`;
    let offersRes = await fetch(offersUrl, { headers: { Authorization: `Bearer ${token}` } });
    let offersData = await offersRes.json();
    fs.writeFileSync('out1.json', JSON.stringify(offersData, null, 2));

    // try multiple
    offersUrl = `${BASE_URL}/v3/shopping/hotel-offers?hotelIds=${rawIds.join(',')}&checkInDate=${checkInDate}&checkOutDate=${checkOutDate}&adults=2&currency=INR`;
    offersRes = await fetch(offersUrl, { headers: { Authorization: `Bearer ${token}` } });
    offersData = await offersRes.json();
    fs.writeFileSync('outMulti.json', JSON.stringify(offersData, null, 2));
};
testAmadeus();
