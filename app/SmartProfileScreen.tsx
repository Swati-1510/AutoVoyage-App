import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  StyleSheet,
  ScrollView,
  Image,
  Alert, // Import Alert
} from "react-native";
import {
  Feather,
  FontAwesome5,
  MaterialCommunityIcons,
} from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../context/AuthContext";

const profilePlaceholder = require("../assets/images/profile-placeholder.png"); // Ensure you have this image or remove this line

const SmartProfileScreen = () => {
  const { user, refreshProfile } = useAuth();
  const [step, setStep] = useState(1);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // 1. STATE TO HOLD DATA
  const [formData, setFormData] = useState({
    legalName: "",
    passportId: "",
    seatPreference: "Window", // Default value
    mealPreference: "Veg", // Default value
    homeAirport: "",
  });

  // 2. HELPER TO UPDATE STATE
  const updateForm = (key: string, value: string) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      setProfileImage(result.assets[0].uri);
    }
  };

  const handleNext = async () => {
    if (step < 3) {
      setStep(step + 1);
    } else {
      // --- FINAL STEP: SAVE TO FIREBASE ---
      if (!user) return;
      setLoading(true);

      try {
        console.log("Saving data:", formData); // Debug log

        // 3. ACTUAL FIREBASE UPDATE
        await updateDoc(doc(db, "users", user.uid), {
          profile: {
            legalName: formData.legalName,
            passportId: formData.passportId,
            homeAirport: formData.homeAirport,
            // You would upload the image to Firebase Storage here in a real app
          },
          preferences: {
            seat: formData.seatPreference,
            meal: formData.mealPreference,
          },
          isOnboarded: true, // This unlocks the home screen
        });

        // 4. REFRESH CONTEXT
        await refreshProfile();
        // The _layout.tsx will handle the redirect now
      } catch (error: any) {
        console.error("Error saving profile:", error);
        Alert.alert("Error", "Failed to save profile: " + error.message);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  // --- UPDATED RENDER FUNCTIONS WITH CONNECTIONS ---

  const renderStep1 = () => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardIconContainer}>
          <FontAwesome5 name="address-card" size={20} color="#365314" />
        </View>
        <Text style={styles.cardTitle}>Identity</Text>
      </View>

      <Text style={styles.inputLabel}>LEGAL NAME</Text>
      <View style={styles.inputWrapper}>
        <TextInput
          style={styles.textInput}
          placeholder="e.g. Sarah Connor"
          // CONNECTED HERE:
          value={formData.legalName}
          onChangeText={(text) => updateForm("legalName", text)}
        />
      </View>

      <Text style={styles.inputLabel}>PASSPORT / ID</Text>
      <View style={styles.inputWrapper}>
        <TextInput
          style={styles.textInput}
          placeholder="Enter ID number"
          // CONNECTED HERE:
          value={formData.passportId}
          onChangeText={(text) => updateForm("passportId", text)}
        />
        <Feather name="lock" size={18} color="#A0A0A0" />
      </View>
    </View>
  );

  const renderStep2 = () => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardIconContainer}>
          <Feather name="sliders" size={20} color="#365314" />
        </View>
        <Text style={styles.cardTitle}>Travel Preferences</Text>
      </View>

      <Text style={styles.inputLabel}>SEAT PREFERENCE</Text>
      <View style={styles.optionSelector}>
        <TouchableOpacity
          onPress={() => updateForm("seatPreference", "Aisle")}
          style={[
            styles.optionButton,
            formData.seatPreference === "Aisle" && styles.optionButtonActive,
          ]}
        >
          <Text
            style={[
              styles.optionText,
              formData.seatPreference === "Aisle" && styles.optionTextActive,
            ]}
          >
            Aisle
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => updateForm("seatPreference", "Window")}
          style={[
            styles.optionButton,
            formData.seatPreference === "Window" && styles.optionButtonActive,
          ]}
        >
          <Text
            style={[
              styles.optionText,
              formData.seatPreference === "Window" && styles.optionTextActive,
            ]}
          >
            Window
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.inputLabel}>MEAL PREFERENCE</Text>
      <View style={styles.optionSelector}>
        <TouchableOpacity
          onPress={() => updateForm("mealPreference", "Veg")}
          style={[
            styles.optionButton,
            formData.mealPreference === "Veg" && styles.optionButtonActive,
          ]}
        >
          <Text
            style={[
              styles.optionText,
              formData.mealPreference === "Veg" && styles.optionTextActive,
            ]}
          >
            Veg
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => updateForm("mealPreference", "Non-Veg")}
          style={[
            styles.optionButton,
            formData.mealPreference === "Non-Veg" && styles.optionButtonActive,
          ]}
        >
          <Text
            style={[
              styles.optionText,
              formData.mealPreference === "Non-Veg" && styles.optionTextActive,
            ]}
          >
            Non-Veg
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderStep3 = () => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardIconContainer}>
          <FontAwesome5 name="plane-departure" size={20} color="#365314" />
        </View>
        <Text style={styles.cardTitle}>Home Base</Text>
        <View style={styles.smartPill}>
          <Text style={styles.smartPillText}>✨ SMART</Text>
        </View>
      </View>

      <Text style={styles.inputLabel}>HOME AIRPORT</Text>
      <View style={styles.inputWrapper}>
        <TextInput
          style={styles.textInput}
          placeholder="e.g. JFK, LHR, BOM"
          autoCapitalize="characters"
          // CONNECTED HERE:
          value={formData.homeAirport}
          onChangeText={(text) => updateForm("homeAirport", text)}
        />
      </View>

      <Text style={styles.inputLabel}>BIOMETRIC BOOKING</Text>
      <Text style={styles.descriptionText}>
        Enable Zero-Click booking confirmation using your device's FaceID or
        Fingerprint.
      </Text>
      <TouchableOpacity style={styles.enableButton}>
        <Feather name="shield" size={18} color="white" />
        <Text style={styles.enableButtonText}>Enable Now</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Feather name="arrow-left" size={24} color="#4A2C2A" />
        </TouchableOpacity>
        <Text style={styles.stepText}>STEP {step} OF 3</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.paginationContainer}>
        {[1, 2, 3].map((i) => (
          <View key={i} style={[styles.dot, step >= i && styles.dotActive]} />
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Smart Profile Setup</Text>
        <Text style={styles.subtitle}>
          Start by setting up your traveler identity.
        </Text>

        <View style={styles.profilePicContainer}>
          {/* Use a default image if you don't have the asset */}
          <Image
            source={
              profileImage
                ? { uri: profileImage }
                : { uri: "https://via.placeholder.com/150" }
            }
            style={styles.profilePic}
          />
          <TouchableOpacity onPress={pickImage} style={styles.cameraButton}>
            <Feather name="camera" size={20} color="white" />
          </TouchableOpacity>
        </View>

        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          onPress={handleNext}
          style={styles.continueButton}
          disabled={loading}
        >
          <Text style={styles.continueButtonText}>
            {loading
              ? "SAVING..."
              : step === 3
                ? "FINISH SETUP"
                : "SAVE & CONTINUE"}
          </Text>
          {!loading && <Feather name="arrow-right" size={20} color="#4A2C2A" />}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

// ... STYLES (Keep your existing styles, they were good) ...
const colors = {
  background: "#FDFCF9",
  gold: "#C5A24D",
  darkGreen: "#365314",
  darkBrown: "#4A2C2A",
  lightGray: "#F3F4F6",
  textGray: "#A0A0A0",
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  backButton: { padding: 5 },
  stepText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.textGray,
    letterSpacing: 1,
  },
  paginationContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 15,
  },
  dot: {
    height: 6,
    width: 6,
    borderRadius: 3,
    backgroundColor: colors.lightGray,
    marginHorizontal: 4,
  },
  dotActive: { backgroundColor: colors.gold, width: 20 },
  scrollContent: { alignItems: "center", paddingHorizontal: 20 },
  title: {
    fontSize: 32,
    color: colors.darkBrown,
    fontFamily: "PlayfairDisplay_700Bold",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: colors.textGray,
    marginTop: 8,
    textAlign: "center",
    marginBottom: 20,
  },
  profilePicContainer: { position: "relative", marginBottom: 20 },
  profilePic: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: "white",
    backgroundColor: "#eee",
  },
  cameraButton: {
    position: "absolute",
    bottom: 5,
    right: 5,
    backgroundColor: colors.darkGreen,
    padding: 8,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "white",
  },
  card: {
    backgroundColor: "white",
    borderRadius: 20,
    padding: 24,
    width: "100%",
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 5,
  },
  cardHeader: { flexDirection: "row", alignItems: "center", marginBottom: 20 },
  cardIconContainer: {
    backgroundColor: colors.lightGray,
    padding: 12,
    borderRadius: 30,
    marginRight: 12,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.darkBrown,
    fontFamily: "PlayfairDisplay_700Bold",
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.textGray,
    textTransform: "uppercase",
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.lightGray,
    borderRadius: 12,
    paddingHorizontal: 15,
    marginBottom: 15,
    height: 50,
  },
  textInput: { flex: 1, height: "100%", fontSize: 16, color: colors.darkBrown },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: colors.lightGray,
    backgroundColor: colors.background,
  },
  continueButton: {
    backgroundColor: colors.gold,
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  continueButtonText: {
    color: colors.darkBrown,
    fontWeight: "bold",
    fontSize: 16,
    marginRight: 8,
  },
  optionSelector: { flexDirection: "row", marginBottom: 15 },
  optionButton: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    backgroundColor: colors.lightGray,
    alignItems: "center",
    marginRight: 10,
  },
  optionButtonActive: { backgroundColor: colors.darkGreen },
  optionText: { color: colors.darkBrown, fontWeight: "600" },
  optionTextActive: { color: "white", fontWeight: "bold" },
  smartPill: {
    backgroundColor: colors.lightGray,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    marginLeft: "auto",
  },
  smartPillText: { color: colors.gold, fontWeight: "bold", fontSize: 12 },
  descriptionText: { color: colors.textGray, fontSize: 14, marginBottom: 15 },
  enableButton: {
    backgroundColor: colors.darkGreen,
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  enableButtonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
    marginLeft: 8,
  },
});

export default SmartProfileScreen;
