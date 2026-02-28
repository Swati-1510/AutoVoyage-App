import { Feather, FontAwesome5 } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Dimensions,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FocusInput } from "../components/ui/FocusInput";
import GoogleLogo from "../assets/icons/Google.svg";
import theme from "../constants/theme";
import { useCustomAlert } from "../context/AlertContext";
import { getFriendlyErrorMessage } from "../utils/errorHandler";
import { useAuth } from "../context/AuthContext";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");
const IMAGE_HEIGHT = SCREEN_HEIGHT * 0.38;

const bannerImage = {
  uri: "https://images.unsplash.com/photo-1488085061387-422e29b40080?q=80&w=2831&auto=format&fit=crop",
};

export default function LoginScreen() {
  const { login, loginWithGoogle } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const { showAlert } = useCustomAlert();

  const handleLogin = async () => {
    if (!email || !password) {
      showAlert("Missing Fields", "Please enter both email and password.");
      return;
    }
    try {
      await login(email, password);
    } catch (error: any) {
      showAlert("Login Failed", getFriendlyErrorMessage(error));
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Fixed image header — never moves */}
      <View style={styles.imageSection}>
        <ImageBackground source={bannerImage} style={StyleSheet.absoluteFill} resizeMode="cover">
          <LinearGradient
            colors={["rgba(10,10,20,0.15)", "rgba(10,10,20,0.5)", "rgba(10,10,20,0.88)"]}
            locations={[0, 0.5, 1]}
            style={StyleSheet.absoluteFill}
          />
        </ImageBackground>
        <SafeAreaView style={styles.imageContent} edges={["top"]}>
          <View style={styles.logoRow}>
            <View style={styles.logoIconBox}>
              <FontAwesome5 name="plane-departure" size={13} color="#C5A24D" />
            </View>
            <Text style={styles.logoText}>AUTOVOYAGE</Text>
          </View>
          <View style={styles.heroTextArea}>
            <Text style={styles.tagline}>Your journey,{"\n"}reimagined.</Text>
            <Text style={styles.subTagline}>Sign in to continue your adventure</Text>
          </View>
        </SafeAreaView>
      </View>

      {/* Form — sits below image, doesn't move with keyboard on Android */}
      <KeyboardAvoidingView
        style={styles.formSection}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <SafeAreaView style={styles.card} edges={["bottom"]}>
          {/* Email */}
          <Text style={styles.inputLabel}>EMAIL</Text>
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
            returnKeyType="done"
            rightElement={
              <TouchableOpacity
                onPress={() => setShowPassword((v) => !v)}
                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              >
                <Feather name={showPassword ? "eye" : "eye-off"} size={18} color="#999" />
              </TouchableOpacity>
            }
          />

          <TouchableOpacity style={styles.forgotRow}>
            <Text style={styles.forgotText}>Forgot Password?</Text>
          </TouchableOpacity>

          {/* Sign In */}
          <TouchableOpacity style={styles.signInBtn} onPress={handleLogin} activeOpacity={0.85}>
            <LinearGradient
              colors={["#D4A843", "#C5A24D", "#B8943E"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.signInGradient}
            >
              <Text style={styles.signInText}>SIGN IN</Text>
              <Feather name="arrow-right" size={18} color="#1A1209" />
            </LinearGradient>
          </TouchableOpacity>

          {/* Divider */}
          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerLabel}>OR</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Google */}
          <TouchableOpacity
            style={styles.googleBtn}
            onPress={() => loginWithGoogle()}
            activeOpacity={0.8}
          >
            <GoogleLogo width={20} height={20} />
            <Text style={styles.googleText}>Continue with Google</Text>
          </TouchableOpacity>

          {/* Sign Up */}
          <View style={styles.signUpRow}>
            <Text style={styles.signUpLabel}>Don't have an account? </Text>
            <TouchableOpacity onPress={() => router.push("/signup")}>
              <Text style={styles.signUpLink}>Sign Up</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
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
  logoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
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
  card: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 16,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "#4A3728",
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F7F5F0",
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 54,
    borderWidth: 1.5,
    borderColor: "#E8E0D0",
  },
  textInput: {
    flex: 1,
    height: "100%",
    marginLeft: 10,
    fontSize: 15,
    color: "#1A1209",
  },
  forgotRow: {
    alignItems: "flex-end",
    marginTop: 10,
    marginBottom: 2,
  },
  forgotText: {
    color: "#C5A24D",
    fontSize: 13,
    fontWeight: "600",
  },
  signInBtn: {
    borderRadius: 14,
    overflow: "hidden",
    marginTop: 20,
    shadowColor: "#C5A24D",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  signInGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    gap: 8,
  },
  signInText: {
    color: "#1A1209",
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 18,
    gap: 10,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#E8E0D0",
  },
  dividerLabel: {
    color: "#999",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
  },
  googleBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
    borderRadius: 14,
    paddingVertical: 14,
    borderWidth: 1.5,
    borderColor: "#E8E0D0",
    gap: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  googleText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
  },
  signUpRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 18,
  },
  signUpLabel: {
    color: "#999",
    fontSize: 14,
  },
  signUpLink: {
    color: "#C5A24D",
    fontWeight: "700",
    fontSize: 14,
  },
});
