import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Feather, FontAwesome5 } from '@expo/vector-icons';
import * as LocalAuthentication from 'expo-local-authentication';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming, Easing, cancelAnimation } from 'react-native-reanimated';
import theme from '../constants/theme';

const BookingModalScreen = () => {
  const router = useRouter();
  const pulse = useSharedValue(1);

  // --- CHANGE #1: WE NO LONGER AUTHENTICATE AUTOMATICALLY ---
  useEffect(() => {
    // Start the pulsating animation as soon as the modal opens
    pulse.value = withRepeat(
      withTiming(1.1, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );

    // Clean up the animation when the component unmounts
    return () => cancelAnimation(pulse);
  }, []); // The useEffect now only runs once to start the animation

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: pulse.value }],
    };
  });

  // --- CHANGE #2: THE AUTHENTICATION LOGIC IS NOW IN A SEPARATE FUNCTION ---
  const handleAuthentication = async () => {
    // Stop the animation when the user taps
    cancelAnimation(pulse);
    pulse.value = withTiming(1); // Reset to normal size

    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();

    if (!hasHardware || !isEnrolled) {
      Alert.alert('Biometrics not available', 'Please set up Face ID or Fingerprint on your device.');
      router.back(); // Close modal if biometrics aren't set up
      return;
    }

    // Now, we trigger the OS prompt
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Confirm Booking for AutoVoyage',
    });

    if (result.success) {
      console.log('Authentication successful!');
      router.replace('/success'); // Use the correct file name
    } else {
      console.log('Authentication failed or was cancelled.');
      if (router.canGoBack()) {
        router.back();
      }
    }
  };

  return (
    <View style={styles.container}>
      {/* Touchable overlay to dismiss the modal by tapping the background */}
      <TouchableOpacity style={StyleSheet.absoluteFill} onPress={() => router.back()} />
      
      <View style={styles.modalContent}>
        <View style={styles.dragHandle} />
        <Text style={styles.title}>Confirm Booking</Text>

        {/* Flight Details Card */}
        <View style={styles.flightCard}>
          <Image source={{ uri: 'https://companieslogo.com/img/orig/6E.T-264619a3.png?t=1633433243' }} style={styles.airlineLogo} />
          <View>
            <Text style={styles.flightInfo}>Indigo 6E • 10:00 AM</Text>
            <Text style={styles.flightLabel}>AIRLINE & TIME</Text>
          </View>
          <View style={styles.priceContainer}>
            <Text style={styles.flightPrice}>₹4,500</Text>
            <Text style={styles.flightLabel}>TOTAL</Text>
          </View>
        </View>

        {/* Secure Payment Divider */}
        <View style={styles.dividerContainer}>
          <View style={styles.divider} />
          <Text style={styles.dividerText}>secure payment</Text>
          <View style={styles.divider} />
        </View>

        {/* Fingerprint Button */}
        <TouchableOpacity onPress={handleAuthentication}>
            <Animated.View style={[styles.fingerprintOuter, animatedStyle]}>
                <View style={styles.fingerprintInner}>
                    <FontAwesome5 name="fingerprint" size={50} color={theme.colors.primaryGold} />
                </View>
            </Animated.View>
        </TouchableOpacity>

        <Text style={styles.scanText}>SCAN TO PAY & BOOK</Text>
        <View style={styles.verifiedContainer}>
          <FontAwesome5 name="lock" size={12} color={theme.colors.secondaryGreen} />
          <Text style={styles.verifiedText}> Verified by AutoVoyage</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)', // Semi-transparent background
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: theme.colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 40,
    alignItems: 'center',
  },
  dragHandle: {
    width: 40,
    height: 5,
    backgroundColor: '#EAEAEA',
    borderRadius: 2.5,
    marginBottom: 20,
  },
  title: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 24,
    color: theme.colors.textDark,
    marginBottom: 20,
  },
  flightCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 15,
    width: '100%',
    elevation: 3,
    shadowColor: '#000', shadowOpacity: 0.05, shadowOffset: { width: 0, height: 2 }, shadowRadius: 5
  },
  airlineLogo: {
    width: 30,
    height: 30,
    marginRight: 10,
  },
  flightInfo: {
    fontWeight: 'bold',
    color: theme.colors.textDark,
  },
  flightLabel: {
    fontSize: 10,
    color: theme.colors.textGray,
    textTransform: 'uppercase',
  },
  priceContainer: {
    marginLeft: 'auto',
    alignItems: 'flex-end',
  },
  flightPrice: {
    fontWeight: 'bold',
    color: theme.colors.primaryGold,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 30,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: '#EAEAEA',
  },
  dividerText: {
    color: '#D1D5DB',
    fontSize: 10,
    marginHorizontal: 10,
    textTransform: 'uppercase',
  },
  fingerprintOuter: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 10,
    shadowColor: theme.colors.primaryGold, shadowOpacity: 0.1, shadowOffset: { width: 0, height: 4 }, shadowRadius: 15
  },
  fingerprintInner: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: theme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanText: {
    marginTop: 20,
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.textDark,
    letterSpacing: 1,
  },
  verifiedContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  verifiedText: {
    color: theme.colors.secondaryGreen,
    fontSize: 12,
  },
});

export default BookingModalScreen;