import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { doc, setDoc } from "firebase/firestore";
import React, { useRef, useState } from "react";
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import theme from "../constants/theme";
import { useCustomAlert } from "../context/AlertContext";
import { useAuth } from "../context/AuthContext";
import { db } from "../firebase/config";

const SignUpScreen = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [focusedInput, setFocusedInput] = useState("");
  const { signup, refreshProfile } = useAuth();
  const router = useRouter();
  const { showAlert } = useCustomAlert();
  const nameRef = useRef<any>(null);

  React.useEffect(() => {
    const timer = setTimeout(() => nameRef.current?.focus(), 100);
    return () => clearTimeout(timer);
  }, []);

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
        // 1. Create the user document
        await setDoc(doc(db, "users", userCredential.user.uid), {
          fullName: name,
          email: email,
          createdAt: new Date(),
          isOnboarded: false, // <--- CRITICAL: Mark as incomplete
        });

        // 2. Refresh the context so it sees the new 'isOnboarded: false' status
        await refreshProfile();

        // 3. The _layout.tsx will automatically redirect to SmartProfileScreen
        // because of the logic we added in Step 2.
      }
    } catch (error: any) {
      console.error(error);
      showAlert(
        "Signup Failed",
        error.message || "An error occurred during signup.",
      );
    }
  };
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header Section */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <Feather
              name="arrow-left"
              size={24}
              color={theme.colors.textDark}
            />
          </TouchableOpacity>
          <View>
            <Text style={styles.title}>Create Account</Text>
            <Text style={styles.subtitle}>Start your journey with us.</Text>
          </View>
        </View>

        {/* Form Section */}
        <View style={styles.formContainer}>
          <Text style={styles.inputLabel}>FULL NAME</Text>
          <View
            style={[
              styles.inputWrapper,
              focusedInput === "name" && styles.inputWrapperFocused,
            ]}
          >
            <Feather
              name="user"
              size={20}
              color={
                focusedInput === "name" ? theme.colors.primaryGold : "#B0B0B0"
              }
            />
            <TextInput
              ref={nameRef}
              style={styles.textInput}
              placeholder="e.g. Sarah Connor"
              placeholderTextColor="#B0B0B0"
              value={name}
              onChangeText={setName}
              onFocus={() => setFocusedInput("name")}
              onBlur={() => setFocusedInput("")}
            />
          </View>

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
                focusedInput === "email" ? theme.colors.primaryGold : "#B0B0B0"
              }
            />
            <TextInput
              style={styles.textInput}
              placeholder="traveler@example.com"
              placeholderTextColor="#B0B0B0"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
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
              style={styles.textInput}
              placeholder="••••••••"
              placeholderTextColor="#B0B0B0"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
              onFocus={() => setFocusedInput("password")}
              onBlur={() => setFocusedInput("")}
            />
          </View>

          <Text style={styles.inputLabel}>CONFIRM PASSWORD</Text>
          <View
            style={[
              styles.inputWrapper,
              focusedInput === "confirmPassword" && styles.inputWrapperFocused,
            ]}
          >
            <Feather
              name="lock"
              size={20}
              color={
                focusedInput === "confirmPassword"
                  ? theme.colors.primaryGold
                  : "#B0B0B0"
              }
            />
            <TextInput
              style={styles.textInput}
              placeholder="••••••••"
              placeholderTextColor="#B0B0B0"
              secureTextEntry
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              onFocus={() => setFocusedInput("confirmPassword")}
              onBlur={() => setFocusedInput("")}
            />
          </View>

          <TouchableOpacity
            style={styles.createAccountButton}
            onPress={handleSignUp}
          >
            <Text style={styles.createAccountButtonText}>CREATE ACCOUNT</Text>
            <Feather
              name="arrow-right"
              size={20}
              color={theme.colors.textDark}
            />
          </TouchableOpacity>

          {/* Sign In Link */}
          <View style={styles.signInContainer}>
            <Text style={styles.signInText}>Already have an account?</Text>
            <TouchableOpacity onPress={() => router.push("/login")}>
              <Text style={styles.signInLink}>Sign In</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  keyboardAvoidingContainer: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 16,
  },
  backButton: {
    marginBottom: 20,
  },
  title: {
    fontSize: 32,
    color: theme.colors.textDark,
    fontFamily: "PlayfairDisplay_700Bold",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#A0A0A0", // A slightly darker gray for better contrast
  },
  formContainer: {
    flex: 1,
    paddingHorizontal: 24,
    paddingBottom: 24,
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
  createAccountButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.primaryGold,
    paddingVertical: 16,
    borderRadius: 15,
    marginTop: 30,
  },
  createAccountButtonText: {
    color: theme.colors.textDark,
    fontSize: 14,
    fontWeight: "bold",
    marginRight: 8,
  },
  signInContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 24,
  },
  signInText: {
    color: "#A0A0A0",
    fontSize: 14,
  },
  signInLink: {
    color: theme.colors.secondaryGreen,
    fontWeight: "bold",
    marginLeft: 4,
    fontSize: 14,
  },
});

export default SignUpScreen;
