import React, { useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import * as LocalAuthentication from 'expo-local-authentication';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming, Easing, cancelAnimation } from 'react-native-reanimated';
import theme from '../constants/theme';

const BookingModalScreen = () => {
  const router = useRouter();
  const pulse = useSharedValue(1);

  const handleAuthentication = useCallback(async () => {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();

    if (!hasHardware || !isEnrolled) {
      Alert.alert('Biometrics not available', 'Please set up biometrics on your device.');
      router.back();
      return;
    }

    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Confirm Booking for AutoVoyage',
    });

    if (result.success) {
      router.replace('/success');
    } else {
      if (router.canGoBack()) {
        router.back();
      }
    }
  }, [router]);

  useEffect(() => {
    // Start the pulsating animation immediately
    pulse.value = withRepeat(
      withTiming(1.1, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );

    // We wait for the modal's slide-up animation to finish
    // before we trigger the biometric prompt to prevent race conditions.
    const timer = setTimeout(() => {
      handleAuthentication();
    }, 500); // 500ms delay

    // Clean up animation and timer on unmount
    return () => {
      cancelAnimation(pulse);
      clearTimeout(timer);
    };
  }, [handleAuthentication, pulse]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: pulse.value }],
    };
  });

  return (
    <View style={styles.container}>
      {/* Background overlay to dismiss the modal */}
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

        {/* This button is now mostly for visual effect, as the prompt appears automatically */}
        <TouchableOpacity onPress={handleAuthentication}>
            <Animated.View style={[styles.fingerprintOuter, animatedStyle]}>
                <View style={styles.fingerprintInner}>
                    <Feather name="key" size={40} color={theme.colors.primaryGold} />
                </View>
            </Animated.View>
        </TouchableOpacity>

        <Text style={styles.scanText}>SCAN TO PAY & BOOK</Text>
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
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: theme.colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 16,
    paddingBottom: 30,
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
    fontFamily: 'PlayfairDisplay_700Bold', // Corrected fontFamily name
    fontSize: 20,
    color: theme.colors.textDark,
    marginBottom: 20,
  },
  flightCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 12,
    width: '100%',
    elevation: 3,
    shadowColor: '#000', shadowOpacity: 0.05, shadowOffset: { width: 0, height: 2 }, shadowRadius: 5
  },
  airlineLogo: {
    width: 24,
    height: 24,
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
    marginVertical: 24,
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
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 10,
    shadowColor: theme.colors.primaryGold, shadowOpacity: 0.1, shadowOffset: { width: 0, height: 4 }, shadowRadius: 15
  },
  fingerprintInner: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: theme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanText: {
    marginTop: 20,
    fontSize: 14,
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

// --- THIS IS THE MISSING LINE ---
export default BookingModalScreen;