import { Feather, FontAwesome5 } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { doc, updateDoc } from "firebase/firestore";
import React, { useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useCustomAlert } from "../context/AlertContext";
import { useAuth } from "../context/AuthContext";
import { db } from "../firebase/config";

const SmartProfileScreen = () => {
  const router = useRouter();
  const { user, refreshProfile, userProfile } = useAuth();
  const { showAlert } = useCustomAlert();
  const [step, setStep] = useState(1);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [focusedInput, setFocusedInput] = useState<string>("");
  const legalNameRef = useRef<any>(null);

  React.useEffect(() => {
    const timer = setTimeout(() => legalNameRef.current?.focus(), 100);
    return () => clearTimeout(timer);
  }, []);

  const [formData, setFormData] = useState({
    legalName: "",
    passportId: "",
    dob: "", // Added: Date of Birth
    gender: "Male", // Added: Gender
    seatPreference: "Window",
    mealPreference: "Veg",
    airlinePreference: "", // Added: Airline Preference
    homeAirport: "",
  });

  React.useEffect(() => {
    if (userProfile) {
      setFormData({
        legalName: userProfile.profile?.legalName || "",
        passportId: userProfile.profile?.passportId || "",
        dob: userProfile.profile?.dob || "",
        gender: userProfile.profile?.gender || "Male",
        seatPreference: userProfile.preferences?.seat || "Window",
        mealPreference: userProfile.preferences?.meal || "Veg",
        airlinePreference: userProfile.preferences?.airline || "",
        homeAirport: userProfile.profile?.homeAirport || "",
      });
      if (userProfile.profilePic) setProfileImage(userProfile.profilePic);
    }
  }, [userProfile]);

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
    if (!result.canceled) setProfileImage(result.assets[0].uri);
  };

  const handleNext = async () => {
    if (step < 3) {
      setStep(step + 1);
    } else {
      if (!user) return;
      setLoading(true);
      try {
        await updateDoc(doc(db, "users", user.uid), {
          profilePic: profileImage || null,
          profile: {
            legalName: formData.legalName,
            passportId: formData.passportId,
            dob: formData.dob, // Saving DOB
            gender: formData.gender, // Saving Gender
            homeAirport: formData.homeAirport,
          },
          preferences: {
            seat: formData.seatPreference,
            meal: formData.mealPreference,
            airline: formData.airlinePreference, // Saving Airline
          },
          isOnboarded: true,
        });
        await refreshProfile();

        // If they already onboarded and are just editing, route back
        if (userProfile?.isOnboarded) {
          router.back();
        }
      } catch (error: any) {
        showAlert("Error", error.message);
      } finally {
        setLoading(false);
      }
    }
  };

  const step1 = useMemo(
    () => (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.cardIconContainer}>
            <FontAwesome5 name="address-card" size={20} color="#365314" />
          </View>
          <Text style={styles.cardTitle}>Identity</Text>
        </View>

        <Text style={styles.inputLabel}>LEGAL NAME</Text>
        <View
          style={[
            styles.inputWrapper,
            focusedInput === "legalName" && styles.inputWrapperFocused,
          ]}
        >
          <TextInput
            ref={legalNameRef}
            style={styles.textInput}
            placeholder="As on Passport"
            value={formData.legalName}
            onChangeText={(t) => updateForm("legalName", t)}
            onFocus={() => setFocusedInput("legalName")}
            onBlur={() => setFocusedInput("")}
          />
        </View>

        <Text style={styles.inputLabel}>PASSPORT NUMBER</Text>
        <View
          style={[
            styles.inputWrapper,
            focusedInput === "passportId" && styles.inputWrapperFocused,
          ]}
        >
          <TextInput
            style={styles.textInput}
            placeholder="X1234567"
            value={formData.passportId}
            onChangeText={(t) => updateForm("passportId", t)}
            onFocus={() => setFocusedInput("passportId")}
            onBlur={() => setFocusedInput("")}
          />
          <Feather name="lock" size={18} color="#A0A0A0" />
        </View>

        {/* NEW FIELDS */}
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <View style={{ width: "48%" }}>
            <Text style={styles.inputLabel}>DOB (DD/MM/YYYY)</Text>
            <View
              style={[
                styles.inputWrapper,
                focusedInput === "dob" && styles.inputWrapperFocused,
              ]}
            >
              <TextInput
                style={styles.textInput}
                placeholder="01/01/1990"
                value={formData.dob}
                onChangeText={(t) => updateForm("dob", t)}
                keyboardType="numeric"
                onFocus={() => setFocusedInput("dob")}
                onBlur={() => setFocusedInput("")}
              />
            </View>
          </View>
          <View style={{ width: "48%" }}>
            <Text style={styles.inputLabel}>GENDER</Text>
            <View style={styles.optionSelector}>
              <TouchableOpacity
                onPress={() => updateForm("gender", "Male")}
                style={[
                  styles.miniButton,
                  formData.gender === "Male" && styles.optionButtonActive,
                ]}
              >
                <Text
                  style={[
                    styles.optionText,
                    formData.gender === "Male" && styles.optionTextActive,
                  ]}
                >
                  M
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => updateForm("gender", "Female")}
                style={[
                  styles.miniButton,
                  formData.gender === "Female" && styles.optionButtonActive,
                ]}
              >
                <Text
                  style={[
                    styles.optionText,
                    formData.gender === "Female" && styles.optionTextActive,
                  ]}
                >
                  F
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
      // eslint-disable-next-line react-hooks/exhaustive-deps
    ),
    [
      focusedInput,
      formData.legalName,
      formData.passportId,
      formData.dob,
      formData.gender,
    ],
  );

  const step2 = useMemo(
    () => (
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
              formData.mealPreference === "Non-Veg" &&
                styles.optionButtonActive,
            ]}
          >
            <Text
              style={[
                styles.optionText,
                formData.mealPreference === "Non-Veg" &&
                  styles.optionTextActive,
              ]}
            >
              Non-Veg
            </Text>
          </TouchableOpacity>
        </View>

        {/* NEW FIELD */}
        <Text style={styles.inputLabel}>PREFERRED AIRLINE</Text>
        <View
          style={[
            styles.inputWrapper,
            focusedInput === "airlinePreference" && styles.inputWrapperFocused,
          ]}
        >
          <TextInput
            style={styles.textInput}
            placeholder="e.g. Indigo, Emirates (Optional)"
            value={formData.airlinePreference}
            onChangeText={(t) => updateForm("airlinePreference", t)}
            onFocus={() => setFocusedInput("airlinePreference")}
            onBlur={() => setFocusedInput("")}
          />
        </View>
      </View>
      // eslint-disable-next-line react-hooks/exhaustive-deps
    ),
    [
      focusedInput,
      formData.seatPreference,
      formData.mealPreference,
      formData.airlinePreference,
    ],
  );

  const step3 = useMemo(
    () => (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.cardIconContainer}>
            <FontAwesome5 name="plane-departure" size={20} color="#365314" />
          </View>
          <Text style={styles.cardTitle}>Home Base</Text>
        </View>
        <Text style={styles.inputLabel}>HOME AIRPORT CODE</Text>
        <View
          style={[
            styles.inputWrapper,
            focusedInput === "homeAirport" && styles.inputWrapperFocused,
          ]}
        >
          <TextInput
            style={styles.textInput}
            placeholder="e.g. BOM, DEL, DXB"
            autoCapitalize="characters"
            value={formData.homeAirport}
            onChangeText={(t) => updateForm("homeAirport", t)}
            onFocus={() => setFocusedInput("homeAirport")}
            onBlur={() => setFocusedInput("")}
          />
        </View>
        <View style={{ flexDirection: "row", marginTop: 10 }}>
          <Feather name="shield" size={24} color="#C5A24D" />
          <Text style={{ marginLeft: 10, color: "#666", flex: 1 }}>
            Your data is encrypted and stored securely. Biometrics will be
            enabled for bookings.
          </Text>
        </View>
      </View>
      // eslint-disable-next-line react-hooks/exhaustive-deps
    ),
    [focusedInput, formData.homeAirport],
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => step > 1 && setStep(step - 1)}
          style={{ padding: 10 }}
        >
          <Feather name="arrow-left" size={24} color="#4A2C2A" />
        </TouchableOpacity>
        <Text style={styles.stepText}>STEP {step} OF 3</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Smart Profile Setup</Text>

        <View style={styles.profilePicContainer}>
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

        {step === 1 && step1}
        {step === 2 && step2}
        {step === 3 && step3}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          onPress={handleNext}
          style={styles.continueButton}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.continueButtonText}>
              {step === 3
                ? userProfile?.isOnboarded
                  ? "SAVE CHANGES"
                  : "FINISH SETUP"
                : "SAVE & CONTINUE"}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FDFCF9" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  stepText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#A0A0A0",
    letterSpacing: 1,
  },
  scrollContent: { alignItems: "center", paddingHorizontal: 20 },
  title: {
    fontSize: 28,
    color: "#4A2C2A",
    fontFamily: "PlayfairDisplay_700Bold",
    textAlign: "center",
    marginVertical: 20,
  },
  profilePicContainer: { position: "relative", marginBottom: 20 },
  profilePic: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: "white",
    backgroundColor: "#eee",
  },
  cameraButton: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "#365314",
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
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  cardHeader: { flexDirection: "row", alignItems: "center", marginBottom: 20 },
  cardIconContainer: {
    backgroundColor: "#F3F4F6",
    padding: 10,
    borderRadius: 30,
    marginRight: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#4A2C2A",
    fontFamily: "PlayfairDisplay_700Bold",
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#A0A0A0",
    textTransform: "uppercase",
    marginBottom: 6,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9F9F9",
    borderRadius: 12,
    paddingHorizontal: 15,
    marginBottom: 15,
    borderWidth: 1.5,
    borderColor: "#EEF0F2",
    height: 55,
  },
  inputWrapperFocused: {
    borderColor: "#C5A24D",
    backgroundColor: "#FFFCF5",
    shadowColor: "#C5A24D",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  textInput: { flex: 1, height: "100%", fontSize: 16, color: "#4A2C2A" },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
    backgroundColor: "white",
  },
  continueButton: {
    backgroundColor: "#C5A24D",
    borderRadius: 15,
    padding: 16,
    alignItems: "center",
    shadowColor: "#C5A24D",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  continueButtonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
    letterSpacing: 1,
  },
  optionSelector: { flexDirection: "row", marginBottom: 15 },
  optionButton: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    marginRight: 10,
  },
  miniButton: {
    flex: 1,
    padding: 10,
    borderRadius: 10,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    marginHorizontal: 2,
  },
  optionButtonActive: { backgroundColor: "#365314" },
  optionText: { color: "#4A2C2A", fontWeight: "600" },
  optionTextActive: { color: "white", fontWeight: "bold" },
});

export default SmartProfileScreen;
