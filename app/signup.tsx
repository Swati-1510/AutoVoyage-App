import { Feather, FontAwesome5 } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { updateProfile } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import React, { useState } from "react";
import {
  Dimensions,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FocusInput } from "../components/ui/FocusInput";
import { useCustomAlert } from "../context/AlertContext";
import { useAuth } from "../context/AuthContext";
import { db } from "../firebase/config";
import { getFriendlyErrorMessage } from "../utils/errorHandler";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");
const IMAGE_HEIGHT = SCREEN_HEIGHT * 0.38;

// A different, inspiring travel image for signup
const bannerImage = {
  uri: "https://images.unsplash.com/photo-1506012787146-f92b2d7d6d96?q=80&w=2938&auto=format&fit=crop",
};

export default function SignUpScreen() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const { signup, refreshProfile } = useAuth();
  const router = useRouter();
  const { showAlert } = useCustomAlert();

  const handleSignUp = async () => {
    if (!name || !email || !password) {
      showAlert("Missing Fields", "Please fill in all fields.");
      return;
    }
    if (password !== confirmPassword) {
      showAlert("Password Mismatch", "Passwords do not match!");
      return;
    }

    try {
      const userCredential = await signup(email, password);
      if (userCredential?.user?.uid) {
        // 1. Update Firebase Auth displayName
        await updateProfile(userCredential.user, { displayName: name });

        // 2. Create the user document (merge to avoid overwriting default fields)
        await setDoc(
          doc(db, "users", userCredential.user.uid),
          {
            fullName: name,
            email: email,
            createdAt: new Date(),
            isOnboarded: false, // <--- CRITICAL: Mark as incomplete
          },
          { merge: true },
        );

        // 2. Refresh the context so it sees the new 'isOnboarded: false' status
        await refreshProfile();

        // 3. The _layout.tsx will automatically redirect to SmartProfileScreen
      }
    } catch (error: any) {
      showAlert("Signup Failed", getFriendlyErrorMessage(error));
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar
        barStyle="light-content"
        translucent
        backgroundColor="transparent"
      />

      {/* Fixed image header */}
      <View style={styles.imageSection}>
        <ImageBackground
          source={bannerImage}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
        >
          <LinearGradient
            colors={[
              "rgba(10,10,20,0.15)",
              "rgba(10,10,20,0.5)",
              "rgba(10,10,20,0.88)",
            ]}
            locations={[0, 0.5, 1]}
            style={StyleSheet.absoluteFill}
          />
        </ImageBackground>
        <SafeAreaView style={styles.imageContent} edges={["top"]}>
          <View style={styles.headerRow}>
            <TouchableOpacity
              onPress={() => router.back()}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Feather name="arrow-left" size={24} color="#fff" />
            </TouchableOpacity>
            <View style={styles.logoRow}>
              <View style={styles.logoIconBox}>
                <FontAwesome5
                  name="plane-departure"
                  size={13}
                  color="#C5A24D"
                />
              </View>
              <Text style={styles.logoText}>AUTOVOYAGE</Text>
            </View>
            <View style={{ width: 24 }} />
          </View>
          <View style={styles.heroTextArea}>
            <Text style={styles.tagline}>Begin your{"\n"}adventure.</Text>
            <Text style={styles.subTagline}>
              Create an account to explore the world
            </Text>
          </View>
        </SafeAreaView>
      </View>

      {/* Form Section */}
      <KeyboardAvoidingView
        style={styles.formSection}
        behavior={Platform.OS === "ios" ? "padding" : "padding"}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <SafeAreaView style={styles.card} edges={["bottom"]}>
            {/* Full Name */}
            <Text style={styles.inputLabel}>FULL NAME</Text>
            <FocusInput
              icon="user"
              value={name}
              onChangeText={setName}
              placeholder="e.g. Sarah Connor"
              returnKeyType="next"
            />

            {/* Email */}
            <Text style={[styles.inputLabel, { marginTop: 16 }]}>
              EMAIL ADDRESS
            </Text>
            <FocusInput
              icon="mail"
              value={email}
              onChangeText={setEmail}
              placeholder="traveler@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              returnKeyType="next"
            />

            {/* Password */}
            <Text style={[styles.inputLabel, { marginTop: 16 }]}>PASSWORD</Text>
            <FocusInput
              icon="lock"
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              secureTextEntry={!showPassword}
              returnKeyType="next"
              rightElement={
                <TouchableOpacity
                  onPress={() => setShowPassword((v) => !v)}
                  hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                >
                  <Feather
                    name={showPassword ? "eye" : "eye-off"}
                    size={18}
                    color="#999"
                  />
                </TouchableOpacity>
              }
            />

            {/* Confirm Password */}
            <Text style={[styles.inputLabel, { marginTop: 16 }]}>
              CONFIRM PASSWORD
            </Text>
            <FocusInput
              icon="lock"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="••••••••"
              secureTextEntry={!showConfirmPassword}
              returnKeyType="done"
              rightElement={
                <TouchableOpacity
                  onPress={() => setShowConfirmPassword((v) => !v)}
                  hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                >
                  <Feather
                    name={showConfirmPassword ? "eye" : "eye-off"}
                    size={18}
                    color="#999"
                  />
                </TouchableOpacity>
              }
            />

            {/* Create Account Button */}
            <TouchableOpacity
              style={styles.signUpBtn}
              onPress={handleSignUp}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={["#D4A843", "#C5A24D", "#B8943E"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.signUpGradient}
              >
                <Text style={styles.signUpText}>CREATE ACCOUNT</Text>
                <Feather name="arrow-right" size={18} color="#1A1209" />
              </LinearGradient>
            </TouchableOpacity>

            {/* Sign In Link */}
            <View style={styles.signInRow}>
              <Text style={styles.signInLabel}>Already have an account? </Text>
              <TouchableOpacity onPress={() => router.push("/login")}>
                <Text style={styles.signInLink}>Sign In</Text>
              </TouchableOpacity>
            </View>
          </SafeAreaView>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#101014", // dark color to match gradient bottom
  },
  imageSection: {
    height: IMAGE_HEIGHT,
    overflow: "hidden",
  },
  imageContent: {
    flex: 1,
    paddingHorizontal: 24,
    paddingBottom: 20,
    justifyContent: "space-between",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 8,
  },
  logoRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  logoIconBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: "rgba(197,162,77,0.18)",
    borderWidth: 1,
    borderColor: "rgba(197,162,77,0.45)",
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: {
    color: "#fff",
    marginLeft: 10,
    fontWeight: "700",
    fontSize: 13,
    letterSpacing: 2.5,
  },
  heroTextArea: {
    marginBottom: 4,
  },
  tagline: {
    fontSize: 38,
    color: "#fff",
    fontFamily: "PlayfairDisplay_700Bold",
    lineHeight: 46,
    letterSpacing: 0.4,
    textShadowColor: "rgba(0,0,0,0.3)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  subTagline: {
    fontSize: 14,
    color: "rgba(255,255,255,0.7)",
    marginTop: 8,
    letterSpacing: 0.3,
  },
  formSection: {
    flex: 1,
    backgroundColor: "#fff",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    marginTop: 0,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 16,
  },
  scrollContent: {
    flexGrow: 1,
  },
  card: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 32, // extra padding for bottom scrolling
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "#4A3728",
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  signUpBtn: {
    borderRadius: 14,
    overflow: "hidden",
    marginTop: 28,
    shadowColor: "#C5A24D",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  signUpGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    gap: 8,
  },
  signUpText: {
    color: "#1A1209",
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
  signInRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 24,
  },
  signInLabel: {
    color: "#999",
    fontSize: 14,
  },
  signInLink: {
    color: "#C5A24D",
    fontWeight: "700",
    fontSize: 14,
  },
});
