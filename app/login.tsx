import { Feather, FontAwesome5 } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import {
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import GoogleLogo from "../assets/icons/Google.svg";
import theme from "../constants/theme";
import { useCustomAlert } from "../context/AlertContext";
import { useAuth } from "../context/AuthContext";

const bannerImage = {
  uri: "https://images.unsplash.com/photo-1594523164102-31518b04d458?q=80&w=2940&auto=format&fit=crop",
};

export default function LoginScreen() {
  const { login, loginWithGoogle } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [focusedInput, setFocusedInput] = useState("");
  const router = useRouter();
  const { showAlert } = useCustomAlert();
  const emailRef = useRef<any>(null);

  React.useEffect(() => {
    const timer = setTimeout(() => emailRef.current?.focus(), 100);
    return () => clearTimeout(timer);
  }, []);

  const handleLogin = async () => {
    if (!email || !password) {
      showAlert("Missing Fields", "Please enter both email and password.");
      return;
    }
    try {
      await login(email, password);
    } catch (error: any) {
      console.error(error);
      showAlert(
        "Login Failed",
        error.message || "An error occurred during login.",
      );
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={0}
      >
        <ScrollView
          contentContainerStyle={styles.scrollViewContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <ImageBackground
            source={bannerImage}
            style={styles.imageHeader}
            resizeMode="cover"
          >
            <View style={styles.headerOverlay}>
              <View style={styles.logoContainer}>
                <FontAwesome5
                  name="plane-departure"
                  size={16}
                  color={theme.colors.primaryGold}
                />
                <Text style={styles.logoText}>AUTOVOYAGE</Text>
              </View>
              <View>
                <Text style={styles.welcomeTitle}>Welcome Back</Text>
                <Text style={styles.welcomeSubtitle}>
                  Your luxury AI co-pilot awaits.
                </Text>
              </View>
            </View>
          </ImageBackground>

          <View style={styles.formContainer}>
            <Text style={styles.inputLabel}>EMAIL ADDRESS</Text>
            <View
              style={[
                styles.inputWrapper,
                focusedInput === "email" && styles.inputWrapperFocused,
              ]}
            >
              <Feather
                name="mail"
                size={20}
                color={
                  focusedInput === "email"
                    ? theme.colors.primaryGold
                    : "#B0B0B0"
                }
              />
              <TextInput
                ref={emailRef}
                onChangeText={setEmail}
                value={email}
                style={styles.textInput}
                placeholder="traveler@example.com"
                placeholderTextColor="#B0B0B0"
                keyboardType="email-address"
                autoCapitalize="none"
                onFocus={() => setFocusedInput("email")}
                onBlur={() => setFocusedInput("")}
              />
            </View>

            <Text style={styles.inputLabel}>PASSWORD</Text>
            <View
              style={[
                styles.inputWrapper,
                focusedInput === "password" && styles.inputWrapperFocused,
              ]}
            >
              <Feather
                name="lock"
                size={20}
                color={
                  focusedInput === "password"
                    ? theme.colors.primaryGold
                    : "#B0B0B0"
                }
              />
              <TextInput
                onChangeText={setPassword}
                value={password}
                style={styles.textInput}
                placeholder="••••••••"
                placeholderTextColor="#B0B0B0"
                secureTextEntry
                onFocus={() => setFocusedInput("password")}
                onBlur={() => setFocusedInput("")}
              />
              <Feather name="eye-off" size={20} color="#B0B0B0" />
            </View>

            <TouchableOpacity>
              <Text style={styles.forgotPassword}>Forgot Password?</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.signInButton} onPress={handleLogin}>
              <Text style={styles.signInButtonText}>SIGN IN</Text>
              <Feather
                name="arrow-right"
                size={20}
                color={theme.colors.textDark}
              />
            </TouchableOpacity>

            <Text style={styles.separatorText}>OR CONTINUE WITH</Text>

            <TouchableOpacity
              style={styles.googleButton}
              onPress={() => loginWithGoogle()}
            >
              <GoogleLogo width={22} height={22} />
              <Text style={styles.googleButtonText}>GOOGLE</Text>
            </TouchableOpacity>

            <View style={styles.signUpContainer}>
              <Text style={styles.signUpText}>Don&apos;t have an account?</Text>
              <TouchableOpacity onPress={() => router.push("/signup")}>
                <Text style={styles.signUpLink}>Sign Up</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollViewContent: {
    flexGrow: 1,
  },
  imageHeader: {
    height: 280,
    justifyContent: "flex-end",
  },
  headerOverlay: {
    padding: 24,
    paddingBottom: 60,
    backgroundColor: "rgba(0,0,0,0.3)",
    height: "100%",
    justifyContent: "space-between",
  },
  logoContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  logoText: {
    color: theme.colors.textDark,
    marginLeft: 10,
    fontWeight: "600",
    fontSize: 14,
    letterSpacing: 1,
  },
  welcomeTitle: {
    fontSize: 40,
    color: theme.colors.textDark,
    fontFamily: "PlayfairDisplay_700Bold",
    letterSpacing: 1.2,
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: theme.colors.textDark,
    marginTop: 8,
  },
  formContainer: {
    flex: 1,
    backgroundColor: theme.colors.background,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    marginTop: -30,
    padding: 24,
  },
  inputLabel: {
    fontSize: 12,
    color: theme.colors.textDark,
    fontWeight: "700",
    marginBottom: 8,
    marginTop: 20,
    textTransform: "uppercase",
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9F9F9",
    borderRadius: 15,
    paddingHorizontal: 16,
    borderWidth: 1.5,
    borderColor: "#F0F0F0",
    height: 55,
  },
  inputWrapperFocused: {
    borderColor: theme.colors.primaryGold,
    backgroundColor: "#FFFCF5",
    shadowColor: theme.colors.primaryGold,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  textInput: {
    flex: 1,
    height: "100%",
    marginLeft: 12,
    fontSize: 16,
  },
  forgotPassword: {
    textAlign: "right",
    color: theme.colors.secondaryGreen,
    marginTop: 12,
    fontSize: 13,
    fontFamily: "PlayfairDisplay_700Bold",
  },
  signInButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.primaryGold,
    paddingVertical: 16,
    borderRadius: 15,
    marginTop: 24,
  },
  signInButtonText: {
    color: theme.colors.textDark,
    fontSize: 14,
    fontWeight: "bold",
    marginRight: 8,
  },
  separatorText: {
    textAlign: "center",
    color: "#C0C0C0",
    marginVertical: 24,
    fontSize: 12,
    fontWeight: "600",
  },
  googleButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "white",
    paddingVertical: 16,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#F0F0F0",
  },
  googleButtonText: {
    marginLeft: 12,
    fontSize: 14,
    fontWeight: "bold",
    color: "#505050",
  },
  signUpContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 24,
  },
  signUpText: {
    color: "#A0A0A0",
    fontSize: 14,
  },
  signUpLink: {
    color: theme.colors.secondaryGreen,
    fontWeight: "bold",
    marginLeft: 4,
    fontSize: 14,
  },
});
