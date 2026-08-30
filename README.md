# AutoVoyage ✈️

AutoVoyage is a premium, AI-powered mobile travel concierge application built using **React Native**, **Expo (SDK 54)**, and **TypeScript**. It offers users a seamless, highly personalized experience to discover destinations, chat with an intelligent travel assistant, search live flights, manage upcoming trips, and securely store travel documents.

## 📸 App Gallery

<div align="center">
  <img width="24%" src="https://github.com/user-attachments/assets/2f042d15-32c1-409f-8790-7f9e1537833c" />
  <img width="24%" src="https://github.com/user-attachments/assets/2de91a6b-3071-4538-ae29-e98e4b7e3314" />
  <img width="24%" src="https://github.com/user-attachments/assets/b959be9b-9dbb-43e5-a7a7-b625b98e6c0a" />
  <img width="24%" src="https://github.com/user-attachments/assets/49146fcf-41cc-4ec4-9227-9b9b9ea86e66" />
</div>

<div align="center">
  <img width="24%" src="https://github.com/user-attachments/assets/677b1740-944e-4a73-b14a-16b14774eb83" />
  <img width="24%" src="https://github.com/user-attachments/assets/50ae9c06-2c58-4858-b608-e6cf6b67f2a0" />
  <img width="24%" src="https://github.com/user-attachments/assets/9080a62c-534f-4796-9b2a-a4eda18640d8" />
  <img width="24%" src="https://github.com/user-attachments/assets/8c703684-62e6-468c-bbe0-bf07b3c7fa05" />
</div>

<div align="center">
  <img width="24%" src="https://github.com/user-attachments/assets/0cc80e6e-3554-49d8-8262-a3434cd8109e" />
  <img width="24%" src="https://github.com/user-attachments/assets/9796032d-d06d-4d7f-8d55-96d4a4171625" />
  <img width="24%" src="https://github.com/user-attachments/assets/bc90b42b-5c0d-426d-8f77-cb37e7b5fd49" />
  <img width="24%" src="https://github.com/user-attachments/assets/ddb22757-ca1d-4b67-87a0-e5f99ed625a1" />
</div>

<div align="center">
  <img width="24%" src="https://github.com/user-attachments/assets/bfb824ca-387a-48d5-87d4-09b3ccd66f99" />
  <img width="24%" src="https://github.com/user-attachments/assets/4332662e-ef78-4c43-8da4-923e29f37b2f" />
</div>

---

## 🌟 Core Features

### 1. 🤖 AI Travel Concierge
* **Powered by Gemini:** Dynamic multi-turn chat powered by Google's `gemini-2.5-flash` model.
* **Context-Aware Assistance:** The AI automatically inherits preferences from the user's smart profile (e.g., home airport, seat preferences, meal choices) to tailor travel suggestions.
* **Structured Commands:** Recognizes flight requests and responds with structured JSON triggers to invoke the live flight search engine.

### 2. ✈️ Live Flight Search & Simulator
* **Amadeus API Integration:** Queries live flight options using the Amadeus Self-Service travel APIs.
* **Best Flights Filtering:** Employs a custom sorting algorithm to rank the top 3 best flight options.
* **Instant Booking Simulator:** Allows users to book flights directly from the chat UI, instantly generating a simulated upcoming trip in Firebase with a 6-character PNR.

### 3. 🛡️ Secure Document Vault
* **Cloudinary Uploads:** Upload documents (Passports, Visas, IDs) seamlessly to Cloudinary storage.
* **Cross-Platform Document Viewer:** Smart downloader via `expo-file-system` and native file handlers (`expo-intent-launcher` on Android and iOS Share Sheet) that open PDFs and images using the correct MIME types.

### 4. 🗂️ Smart Profile Setup
* **Onboarding Wizard:** A beautiful, 3-step wizard to configure the user profile.
* **Identity Vault:** Stores legal name, passport details (marked secure), date of birth, and gender.
* **Travel Preferences:** Save default seat choices (Window/Aisle), meal preferences (Veg/Non-Veg), preferred airlines, and home airport code (e.g., BOM, DEL, DXB).

### 5. 🗺️ Personalized Travel Wishlist
* **Polaroid Design:** Saved destinations are rendered as interactive, Polaroid-style cards.
* **Visual Glow Hints:** Implements smooth edge-glow animations via `react-native-reanimated` to guide navigation.
* **Wishlist Notes Panel:** Add personal plans, logs, and bucket-list ideas for each favorited destination.

---

## 🛠️ Technology Stack

| Component | Technology |
| :--- | :--- |
| **Frontend Framework** | React Native, Expo SDK 54, TypeScript |
| **Routing & Navigation** | Expo Router (File-based routing) |
| **AI Integration** | Google Generative AI (`@google/generative-ai`) |
| **External Travel APIs** | Amadeus Self-Service APIs |
| **Database & Auth** | Firebase (Auth, Firestore, Storage) |
| **Media Host & Uploader** | Cloudinary |
| **Animations** | React Native Reanimated |
| **Styling** | Custom themed styling, `@expo/vector-icons`, SVG Support |

---

## 📂 Project Structure

```text
AutoVoyageNew/
├── app/                      # Application navigation and screens
│   ├── (tabs)/               # Tab-based main navigation
│   │   ├── index.tsx         # Home screen (Trending, Weekend getaways)
│   │   ├── chat.tsx          # AI Concierge Chat assistant interface
│   │   ├── favorites.tsx     # Wishlist / Polaroid destination cards
│   │   ├── trips.tsx         # List of upcoming and past booked trips
│   │   └── profile.tsx       # Profile settings & Document Vault router
│   ├── trip/
│   │   └── [id].tsx          # Destination detail view
│   ├── SmartProfileScreen.tsx# 3-step smart profile wizard setup
│   ├── document-vault.tsx    # Secure Document Vault (Cloudinary + native viewer)
│   ├── login.tsx             # Authentication - Login Screen
│   ├── signup.tsx            # Authentication - Signup Screen
│   ├── welcome.tsx           # Initial App Launch Landing page
│   └── _layout.tsx           # Root navigation structure
├── components/               # Reusable UI components
│   ├── ui/                   # Modular design system cards & panels
│   │   ├── PolaroidCard.tsx  # Wishlist Polaroid card wrapper
│   │   ├── NotesPanel.tsx    # Wishlist notes editor
│   │   ├── TripCard.tsx      # Ticket and booking details card
│   │   └── DestinationCard.tsx# Trending/Getaway destination card
│   └── themed-view/text.tsx  # Accessibility themed wrapper elements
├── services/                 # API client integrations
│   ├── amadeusService.ts     # Amadeus flights authentication & queries
│   ├── firebaseService.ts    # Firebase Firestore data transactions
│   └── geminiService.ts      # Gemini 2.5 Flash chat & system prompt config
├── utils/                    # Shared helper and utility scripts
│   └── imageUtils.ts         # High performance image optimization
├── constants/                # Theme declarations and application configuration
│   ├── theme.ts              # Global colors, typography, spacing
│   └── mockData.ts           # Mock destinations, getaways, and trips
├── firebase/                 # Firebase SDK integration config
│   └── config.ts             # Web SDK initialization and instance handlers
├── env.ts                    # Application secrets & API tokens (Keep secure!)
└── app.json                  # Expo project configurations
```

---

## 🚀 Getting Started

### 📋 Prerequisites

Ensure you have the following installed on your machine:
* [Node.js](https://nodejs.org/) (v18 or higher recommended)
* [Expo Go](https://expo.dev/go) app installed on your physical device, or an Emulator/Simulator (Android Studio / Xcode)

### ⚙️ Setup & Configuration

1. **Clone the project files & navigate into the folder:**
   ```bash
   cd AutoVoyageNew
   ```

2. **Install all packages and dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables (`env.ts`):**
   Create/update the `env.ts` file in the root directory to store your API keys:
   ```typescript
   export const GEMINI_API_KEY = "YOUR_GEMINI_API_KEY";
   export const AMADEUS_CLIENT_ID = "YOUR_AMADEUS_CLIENT_ID";
   export const AMADEUS_CLIENT_SECRET = "YOUR_AMADEUS_CLIENT_SECRET";
   ```

4. **Firebase Configuration (`firebase/config.ts`):**
   Ensure your Firebase Web App configuration object is updated with correct settings:
   ```typescript
   const firebaseConfig = {
     apiKey: "YOUR_FIREBASE_API_KEY",
     authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
     projectId: "YOUR_PROJECT_ID",
     storageBucket: "YOUR_PROJECT_ID.appspot.com",
     messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
     appId: "YOUR_APP_ID"
   };
   ```

5. **Cloudinary Configuration (`app/document-vault.tsx`):**
   Provide your Cloudinary Cloud Name and Upload Preset in the vault screen configuration:
   ```typescript
   const CLOUDINARY_CLOUD_NAME = "YOUR_CLOUDINARY_CLOUD_NAME";
   const CLOUDINARY_UPLOAD_PRESET = "YOUR_CLOUDINARY_UPLOAD_PRESET";
   ```

### 🏃 Running the App

Start the Expo Development Server:
```bash
npx expo start
```

* Press **`a`** to open in Android Emulator.
* Press **`i`** to open in iOS Simulator.
* Scan the **QR Code** displayed in the terminal using the Expo Go app on a physical device.

---

## 🔒 Security Best Practices

* **Sensitive Data:** Keep all credentials out of public repositories. Use local secret management if deploying production builds.
* **Document Vault:** Passports and IDs uploaded via the Document Vault are routed through secure preset channels.
* **Biometric Auth Ready:** Designed with slots for biometrics or screen locks via `expo-local-authentication` during checkout flow simulators.

---

## 📄 License
This project is private and proprietary. All rights reserved.
