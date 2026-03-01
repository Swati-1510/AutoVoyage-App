import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFonts } from "expo-font";
import { Stack, useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import React, { useEffect } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AlertProvider } from "../context/AlertContext";
import { AuthProvider, useAuth } from "../context/AuthContext";

SplashScreen.preventAutoHideAsync();

function RootLayoutNav() {
  const { user, userProfile, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    const handleNavigation = async () => {
      // --- TEMPORARY FIX: UNCOMMENT THIS LINE TO RESET EVERYTHING ---
      // await AsyncStorage.clear();
      if (isLoading) return;

      const currentRoute = segments[0] as string;
      const inTabsGroup = currentRoute === "(tabs)";

      // Public screens that don't need login
      const inAuthGroup =
        currentRoute === "welcome" ||
        currentRoute === "login" ||
        currentRoute === "signup";

      const isDeepScreen =
        currentRoute === "trip" ||
        currentRoute === "booking-modal" ||
        currentRoute === "success" ||
        currentRoute === "document-vault" ||
        currentRoute === "co-travelers" ||
        currentRoute === "explore" ||
        currentRoute === "category" ||
        currentRoute === "SmartProfileScreen" ||
        currentRoute === "qr";

      // --- USER IS LOGGED IN ---
      if (user) {
        // Wait for profile to load from Firestore
        if (userProfile === null) return;

        if (!userProfile.isOnboarded) {
          // Force new users to finish profile setup
          if (currentRoute !== "SmartProfileScreen")
            router.replace("/SmartProfileScreen");
        } else if (!inTabsGroup && !isDeepScreen) {
          // Send completed users to Home
          router.replace("/(tabs)");
        }
      }
      // --- USER IS NOT LOGGED IN ---
      else {
        // 1. If user is already navigating auth screens, let them be.
        if (inAuthGroup) {
          return;
        }

        // 2. Only make a decision if we are sitting on the Splash Screen (index)
        if (currentRoute === "index" || !currentRoute) {
          const hasOpenedBefore =
            await AsyncStorage.getItem("@hasOpenedBefore");

          if (hasOpenedBefore) {
            // Returning user -> Login
            router.replace("/login");
          } else {
            // Brand new user -> Welcome
            await AsyncStorage.setItem("@hasOpenedBefore", "true");
            router.replace("/welcome");
          }
        }
        // 3. If accessing a protected route (like tabs) without login -> Kick to Login
        else {
          router.replace("/login");
        }
      }
    };

    handleNavigation();
  }, [user, userProfile, isLoading, segments]);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="welcome" />
      <Stack.Screen name="login" />
      <Stack.Screen name="signup" />
      <Stack.Screen name="SmartProfileScreen" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="explore" />
      <Stack.Screen name="category/[name]" />
      <Stack.Screen name="trip/[id]" />
      <Stack.Screen
        name="booking-modal"
        options={{ presentation: "transparentModal" }}
      />
      <Stack.Screen name="success/index" options={{ presentation: "modal" }} />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    PlayfairDisplay_700Bold: require("../assets/fonts/PlayfairDisplay-Bold.ttf"),
    PlayfairDisplay_400Regular: require("../assets/fonts/PlayfairDisplay-Regular.ttf"),
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <AuthProvider>
        <AlertProvider>
          <RootLayoutNav />
        </AlertProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
