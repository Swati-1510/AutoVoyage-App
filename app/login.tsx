import { Feather, FontAwesome5 } from "@expo/vector-icons";
import { useRouter } from "expo-router";
// 1. IMPORT useCallback from React
import React, { useState, useCallback } from "react";
import {
  ImageBackground,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Platform,
  KeyboardAvoidingView, // Added KeyboardAvoidingView
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScrollView } from 'react-native';
import { useAuth } from '../context/AuthContext';
import GoogleLogo from "../assets/icons/Google.svg";
import theme from "../constants/theme";

const bannerImage = {
  uri: "https://images.unsplash.com/photo-1594523164102-31518b04d458?q=80&w=2940&auto=format&fit=crop",
};

// 2. WRAP THE ENTIRE COMPONENT in React.memo
const LoginScreen = React.memo(() => {
  const { login,loginWithGoogle } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  // Removed focusedInput state
  const router = useRouter();

  // Removed handleFocus and handleBlur useCallback definitions

 const handleLogin = async () => {
    if (!email || !password) {
      alert('Please enter both email and password.');
      return;
    }
    try {
      await login(email, password);
      // NO MANUAL REDIRECT NEEDED.
      // The AuthProvider detects the login -> updates state.
      // The _layout.tsx detects state -> checks Firestore -> redirects to Home or SmartProfile.
    } catch (error: any) {
      console.error(error);
      alert('Login Failed: ' + error.message);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />
      <KeyboardAvoidingView // Added KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0} // Adjust as needed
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
                  // Removed conditional focusedInput styling
                ]}
              >
                <Feather name="mail" size={20} color={theme.colors.primaryGold} />
                <TextInput
                  onChangeText={setEmail} value={email}
                  style={styles.textInput}
                  placeholder="traveler@example.com"
                  placeholderTextColor="#B0B0B0"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  // Removed onFocus and onBlur props
                />
              </View>

              <Text style={styles.inputLabel}>PASSWORD</Text>
              <View
                style={[
                  styles.inputWrapper,
                  // Removed conditional focusedInput styling
                ]}
              >
                <Feather name="lock" size={20} color={theme.colors.primaryGold} />
                <TextInput
                  onChangeText={setPassword} value={password}
                  style={styles.textInput}
                  placeholder="••••••••"
                  placeholderTextColor="#B0B0B0"
                  secureTextEntry
                  // Removed onFocus and onBlur props
                />
                <Feather name="eye-off" size={20} color="#B0B0B0" />
              </View>

              <TouchableOpacity>
                <Text style={styles.forgotPassword}>Forgot Password?</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.signInButton}
                 onPress={handleLogin}            >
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
});

LoginScreen.displayName = 'LoginScreen';

const styles = StyleSheet.create({
  safeArea: { // New style for SafeAreaView
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  keyboardAvoidingView: { // New style for KeyboardAvoidingView
    flex: 1,
  },
  scrollViewContent: { // New style for ScrollView's contentContainerStyle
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
    backgroundColor: "white",
    borderRadius: 15,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: "#F0F0F0",
    height: 50,
  },
  inputWrapperFocused: {
    borderColor: theme.colors.primaryGold,
    shadowColor: theme.colors.primaryGold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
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

export default LoginScreen;
