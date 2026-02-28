import { Feather, FontAwesome5 } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { doc, updateDoc } from "firebase/firestore";
import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  BackHandler,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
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
import { FocusInput } from "../components/ui/FocusInput";
import { getFriendlyErrorMessage } from "../utils/errorHandler";

/** Auto-formats input as DD/MM/YYYY by inserting slashes after digit groups */
const formatDate = (text: string): string => {
  const digits = text.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
};

const AIRLINES = [
  'IndiGo', 'Air India', 'SpiceJet', 'Vistara', 'Go First',
  'AirAsia India', 'Air Arabia', 'Emirates', 'Qatar Airways',
  'Singapore Airlines', 'Lufthansa', 'British Airways', 'Etihad Airways',
  'Fly Dubai', 'Oman Air', 'Thai Airways', 'Cathay Pacific',
  'Air France', 'KLM', 'Turkish Airlines',
];

const AIRPORTS = [
  'DEL – Indira Gandhi Intl, Delhi',
  'BOM – Chhatrapati Shivaji, Mumbai',
  'BLR – Kempegowda Intl, Bangalore',
  'HYD – Rajiv Gandhi Intl, Hyderabad',
  'MAA – Chennai Intl, Chennai',
  'CCU – Netaji Subhas, Kolkata',
  'COK – Cochin Intl, Kochi',
  'AMD – Sardar Vallabhbhai Patel, Ahmedabad',
  'GOI – Goa Intl, Goa',
  'PNQ – Pune Intl, Pune',
  'JAI – Jaipur Intl, Jaipur',
  'LKO – Chaudhary Charan Singh, Lucknow',
  'NAG – Dr. Babasaheb Ambedkar, Nagpur',
  'IXC – Chandigarh Intl',
  'PAT – Jay Prakash Narayan, Patna',
  'DXB – Dubai Intl',
  'AUH – Abu Dhabi Intl',
  'SIN – Changi, Singapore',
  'LHR – Heathrow, London',
  'JFK – John F Kennedy, New York',
];

type DropdownPickerProps = {
  label: string;
  value: string;
  options: string[];
  onSelect: (v: string) => void;
  placeholder?: string;
};

const DropdownPicker = ({ label, value, options, onSelect, placeholder }: DropdownPickerProps) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const filtered = options.filter(o => o.toLowerCase().includes(search.toLowerCase()));
  return (
    <>
      <Text style={dropdownStyles.label}>{label}</Text>
      <TouchableOpacity style={dropdownStyles.trigger} onPress={() => setOpen(true)}>
        <Text style={value ? dropdownStyles.triggerText : dropdownStyles.triggerPlaceholder}>
          {value || placeholder || 'Select…'}
        </Text>
        <Feather name="chevron-down" size={18} color="#A0A0A0" />
      </TouchableOpacity>
      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <View style={dropdownStyles.overlay}>
          <View style={dropdownStyles.sheet}>
            <View style={dropdownStyles.sheetHeader}>
              <Text style={dropdownStyles.sheetTitle}>{label}</Text>
              <TouchableOpacity onPress={() => { setOpen(false); setSearch(''); }}>
                <Feather name="x" size={22} color="#4A2C2A" />
              </TouchableOpacity>
            </View>
            <View style={dropdownStyles.searchBox}>
              <Feather name="search" size={16} color="#A0A0A0" />
              <TextInput
                style={dropdownStyles.searchInput}
                placeholder="Search…"
                placeholderTextColor="#A0A0A0"
                value={search}
                onChangeText={setSearch}
                autoFocus
              />
            </View>
            <ScrollView keyboardShouldPersistTaps="handled">
              {filtered.map((opt) => (
                <TouchableOpacity
                  key={opt}
                  style={[
                    dropdownStyles.option,
                    opt === value && dropdownStyles.optionActive,
                  ]}
                  onPress={() => { onSelect(opt); setOpen(false); setSearch(''); }}
                >
                  <Text style={[
                    dropdownStyles.optionText,
                    opt === value && dropdownStyles.optionTextActive,
                  ]}>{opt}</Text>
                  {opt === value && <Feather name="check" size={16} color="#365314" />}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
};

const dropdownStyles = StyleSheet.create({
  label: { fontSize: 11, fontWeight: '700', color: '#4A2C2A', letterSpacing: 0.6, marginBottom: 6, textTransform: 'uppercase' },
  trigger: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#fff', borderWidth: 1, borderColor: '#E8E6E1', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 14, marginBottom: 16 },
  triggerText: { fontSize: 15, color: '#4A2C2A', flex: 1 },
  triggerPlaceholder: { fontSize: 15, color: '#A0A0A0', flex: 1 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: '#FDFCF9', borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '70%', paddingBottom: 20 },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: '#E8E6E1' },
  sheetTitle: { fontSize: 18, fontFamily: 'PlayfairDisplay_700Bold', color: '#4A2C2A' },
  searchBox: { flexDirection: 'row', alignItems: 'center', margin: 12, backgroundColor: '#F5F3ED', borderRadius: 10, paddingHorizontal: 12 },
  searchInput: { flex: 1, paddingVertical: 10, paddingLeft: 8, fontSize: 15, color: '#4A2C2A' },
  option: { paddingHorizontal: 20, paddingVertical: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#F5F3ED' },
  optionActive: { backgroundColor: 'rgba(54,83,20,0.06)' },
  optionText: { fontSize: 15, color: '#4A2C2A' },
  optionTextActive: { color: '#365314', fontWeight: '600' },
});

const SmartProfileScreen = () => {
  const router = useRouter();
  const { user, refreshProfile, userProfile } = useAuth();
  const { showAlert } = useCustomAlert();
  const [step, setStep] = useState(1);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Block Android hardware back button during onboarding
  React.useEffect(() => {
    if (userProfile?.isOnboarded) return; // editing mode: allow back
    const sub = BackHandler.addEventListener("hardwareBackPress", () => true);
    return () => sub.remove();
  }, [userProfile?.isOnboarded]);

  const [formData, setFormData] = useState({
    legalName: "",
    passportId: "",
    dob: "",
    gender: "Male",
    seatPreference: "Window",
    mealPreference: "Veg",
    airlinePreference: "",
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
    // Step 1 Validation
    if (step === 1) {
      if (!formData.legalName.trim() || !formData.passportId.trim() || !formData.dob.trim()) {
        showAlert("Missing Fields", "Please fill in all identity details before proceeding.");
        return;
      }
    }
    
    // Step 2 Validation (Airline is optional)
    if (step === 2) {
      if (!formData.seatPreference || !formData.mealPreference) {
        showAlert("Missing Preferences", "Please select your seat and meal preferences.");
        return;
      }
    }

    // Step 3 Validation
    if (step === 3) {
      if (!formData.homeAirport) {
        showAlert("Home Base Required", "Please select your home airport to complete setup.");
        return;
      }
    }

    if (step < 3) {
      setStep(step + 1);
    } else {
      if (!user) return;
      setLoading(true);
      // Capture BEFORE async save — userProfile state is stale after await
      const wasAlreadyOnboarded = userProfile?.isOnboarded === true;
      try {
        await updateDoc(doc(db, "users", user.uid), {
          profilePic: profileImage || null,
          profile: {
            legalName: formData.legalName,
            passportId: formData.passportId,
            dob: formData.dob,
            gender: formData.gender,
            homeAirport: formData.homeAirport,
          },
          preferences: {
            seat: formData.seatPreference,
            meal: formData.mealPreference,
            airline: formData.airlinePreference,
          },
          isOnboarded: true,
        });
        await refreshProfile();

        if (wasAlreadyOnboarded) {
          if (router.canGoBack()) router.back();
        } else {
          router.replace("/");
        }
      } catch (error: any) {
        showAlert("Error", getFriendlyErrorMessage(error));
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
        <FocusInput
          placeholder="As on Passport"
          value={formData.legalName}
          onChangeText={(t) => updateForm('legalName', t)}
          returnKeyType="next"
        />

        <Text style={styles.inputLabel}>PASSPORT NUMBER</Text>
        <FocusInput
          icon="lock"
          placeholder="X1234567"
          value={formData.passportId}
          onChangeText={(t) => updateForm('passportId', t)}
          autoCapitalize="characters"
          returnKeyType="next"
        />

        <Text style={styles.inputLabel}>DOB (DD/MM/YYYY)</Text>
        <FocusInput
          placeholder="01/01/1990"
          value={formData.dob}
          onChangeText={(t) => updateForm('dob', formatDate(t))}
          keyboardType="numeric"
        />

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
    ),
    [formData.legalName, formData.passportId, formData.dob, formData.gender],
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

        <DropdownPicker
          label="PREFERRED AIRLINE"
          value={formData.airlinePreference}
          options={AIRLINES}
          onSelect={(v) => updateForm('airlinePreference', v)}
          placeholder="Select airline (Optional)"
        />
      </View>
    ),
    [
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
        <DropdownPicker
          label="HOME AIRPORT"
          value={formData.homeAirport}
          options={AIRPORTS}
          onSelect={(v) => updateForm('homeAirport', v)}
          placeholder="Select your home airport"
        />
        <View style={{ flexDirection: "row", marginTop: 10 }}>
          <Feather name="shield" size={24} color="#C5A24D" />
          <Text style={{ marginLeft: 10, color: "#666", flex: 1 }}>
            Your data is encrypted and stored securely. Biometrics will be
            enabled for bookings.
          </Text>
        </View>
      </View>
    ),
    [formData.homeAirport],
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => {
            if (step > 1) {
              setStep(step - 1);
            } else if (router.canGoBack()) {
              router.back();
            }
          }}
          style={{ padding: 10 }}
        >
          <Feather name="arrow-left" size={24} color="#4A2C2A" />
        </TouchableOpacity>
        <Text style={styles.stepText}>STEP {step} OF 3</Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "padding"}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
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
      </KeyboardAvoidingView>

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
