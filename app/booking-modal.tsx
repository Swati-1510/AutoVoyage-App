import { Feather } from "@expo/vector-icons";
import * as LocalAuthentication from "expo-local-authentication";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import theme from "../constants/theme";
import { useCustomAlert } from "../context/AlertContext";
import { useAuth } from "../context/AuthContext";
import {
  createMockBooking,
  createMockHotelBooking,
  updateWalletBalance,
} from "../services/firebaseService";

const BookingModalScreen = () => {
  const router = useRouter();
  const { flightData, hotelData } = useLocalSearchParams();
  const pulse = useSharedValue(1);
  const { user, userProfile, refreshProfile } = useAuth();
  const { showAlert } = useCustomAlert();
  const [isProcessing, setIsProcessing] = useState(false);

  let flight: any = null;
  let hotel: any = null;
  try {
    if (typeof flightData === "string") {
      flight = JSON.parse(decodeURIComponent(flightData));
    }
    if (typeof hotelData === "string") {
      hotel = JSON.parse(decodeURIComponent(hotelData));
    }
  } catch (e) {
    console.error("Failed to parse booking data", e);
  }

  const handleAuthentication = useCallback(async () => {
    if ((!flight && !hotel) || !user) {
      router.back();
      return;
    }

    // 1. Calculate price integer
    let priceStr = flight ? flight.price : hotel ? hotel.price : "0";
    // Strip non-numeric characters (like ₹ and commas)
    let parsedPrice = parseInt(priceStr.replace(/[^0-9]/g, ""), 10) || 0;

    // 2. Check Wallet Balance
    const currentBalance = userProfile?.walletBalance || 0;
    if (currentBalance < parsedPrice) {
      showAlert(
        "Insufficient Funds",
        `Your wallet balance is ₹${currentBalance.toLocaleString()}, but this booking costs ₹${parsedPrice.toLocaleString()}. Please top up your wallet.`,
      );
      return;
    }

    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();

    if (!hasHardware || !isEnrolled) {
      showAlert(
        "Biometrics not available",
        "Please set up biometrics on your device.",
      );
      router.back();
      return;
    }

    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: "Confirm Booking for AutoVoyage",
    });

    if (result.success) {
      setIsProcessing(true);
      let bookingResult;

      try {
        if (flight) {
          bookingResult = await createMockBooking(user.uid, flight);
        } else {
          bookingResult = await createMockHotelBooking(user.uid, hotel);
        }

        if (bookingResult.success) {
          // 3. Deduct from wallet
          const newBalance = currentBalance - parsedPrice;
          await updateWalletBalance(user.uid, newBalance);
          await refreshProfile(); // Refresh context state

          router.replace({
            pathname: "/success",
            params: flight ? { flightData } : { hotelData },
          });
        } else {
          showAlert(
            "Booking Failed",
            "Something went wrong. Please try again.",
          );
          router.back();
        }
      } catch (error) {
        console.error(error);
        showAlert("Booking Failed", "An error occurred.");
        router.back();
      } finally {
        setIsProcessing(false);
      }
    } else {
      if (router.canGoBack()) {
        router.back();
      }
    }
  }, [router, flight, hotel, user, userProfile, refreshProfile]);

  useEffect(() => {
    // Start the pulsating animation immediately
    pulse.value = withRepeat(
      withTiming(1.05, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    );

    // Clean up animation on unmount
    return () => {
      cancelAnimation(pulse);
    };
  }, [pulse]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: pulse.value }],
    };
  });

  return (
    <View style={styles.container}>
      {/* Background overlay to dismiss the modal */}
      <TouchableOpacity
        style={StyleSheet.absoluteFill}
        onPress={() => router.back()}
      />

      <View style={styles.modalContent}>
        <View style={styles.dragHandle} />
        <Text style={styles.title}>Confirm Booking</Text>

        {flight && (
          <View style={styles.flightCard}>
            <Image
              source={{
                uri: `https://content.airhex.com/content/logos/airlines_${flight.airlineCode}_200_50_s.png`,
              }}
              style={styles.airlineLogo}
            />
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={styles.flightInfo} numberOfLines={1}>
                {flight.airlineName || flight.airlineCode} •{" "}
                {flight.departureTime}
              </Text>
              <Text style={styles.flightLabel}>AIRLINE & TIME</Text>
            </View>
            <View style={styles.priceContainer}>
              <Text style={styles.flightPrice}>{flight.price}</Text>
              <Text style={styles.flightLabel}>TOTAL</Text>
            </View>
          </View>
        )}

        {hotel && (
          <View style={styles.flightCard}>
            <Feather
              name="home"
              size={24}
              color={theme.colors.primaryGold}
              style={{ marginRight: 15 }}
            />
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={styles.flightInfo} numberOfLines={1}>
                {hotel.name}
              </Text>
              <Text style={styles.flightLabel}>{hotel.address}</Text>
            </View>
            <View style={styles.priceContainer}>
              <Text style={styles.flightPrice}>{hotel.price}</Text>
              <Text style={styles.flightLabel}>TOTAL</Text>
            </View>
          </View>
        )}

        <View style={styles.dividerContainer}>
          <View style={styles.divider} />
          <Text style={styles.dividerText}>secure payment</Text>
          <View style={styles.divider} />
        </View>

        <Animated.View style={[styles.buttonContainer, animatedStyle]}>
          <TouchableOpacity
            style={styles.proceedButton}
            onPress={handleAuthentication}
            disabled={isProcessing}
          >
            {isProcessing ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <Text style={styles.proceedButtonText}>PROCEED TO BOOK</Text>
            )}
          </TouchableOpacity>
        </Animated.View>

        <View style={styles.verifiedContainer}>
          <Feather name="lock" size={12} color={theme.colors.secondaryGreen} />
          <Text style={styles.verifiedText}> Verified by AutoVoyage</Text>
        </View>
      </View>
    </View>
  );
};

// ... Your styles remain exactly the same ...
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: theme.colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 16,
    paddingBottom: 30,
    alignItems: "center",
  },
  dragHandle: {
    width: 40,
    height: 5,
    backgroundColor: "#EAEAEA",
    borderRadius: 2.5,
    marginBottom: 20,
  },
  title: {
    fontFamily: "PlayfairDisplay_700Bold", // Corrected fontFamily name
    fontSize: 20,
    color: theme.colors.textDark,
    marginBottom: 20,
  },
  flightCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    borderRadius: 15,
    padding: 12,
    width: "100%",
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 5,
  },
  airlineLogo: {
    width: 32,
    height: 32,
    marginRight: 10,
    resizeMode: "contain",
  },
  flightInfo: {
    fontWeight: "bold",
    color: theme.colors.textDark,
  },
  flightLabel: {
    fontSize: 10,
    color: theme.colors.textGray,
    textTransform: "uppercase",
  },
  priceContainer: {
    marginLeft: "auto",
    alignItems: "flex-end",
  },
  flightPrice: {
    fontWeight: "bold",
    color: theme.colors.primaryGold,
  },
  dividerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 24,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: "#EAEAEA",
  },
  dividerText: {
    color: "#D1D5DB",
    fontSize: 10,
    marginHorizontal: 10,
    textTransform: "uppercase",
  },
  buttonContainer: {
    width: "100%",
    alignItems: "center",
    marginBottom: 20,
  },
  proceedButton: {
    backgroundColor: theme.colors.primaryGold,
    paddingVertical: 18,
    paddingHorizontal: 32,
    borderRadius: 30,
    width: "90%",
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
    shadowColor: theme.colors.primaryGold,
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
  },
  proceedButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
    letterSpacing: 1.5,
  },
  verifiedContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },
  verifiedText: {
    color: theme.colors.secondaryGreen,
    fontSize: 12,
  },
});

// --- THIS IS THE MISSING LINE ---
export default BookingModalScreen;
