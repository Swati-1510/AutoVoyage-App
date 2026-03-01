// The complete animated Splash Screen code from our previous conversations goes here.
// It will automatically navigate to the login screen after its animation.
// If the user is already logged in, the Root Layout will intercept and redirect to /(tabs)
import React, { useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FontAwesome5 } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuth } from "../context/AuthContext";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
  interpolate,
  withSpring,
  withDelay,
  withSequence,
} from "react-native-reanimated";
import theme from "../constants/theme";
import { LinearGradient } from "expo-linear-gradient";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

const SplashScreen = () => {
  const router = useRouter();
  const { user, userProfile } = useAuth();
  
  // Animation values
  const cardScale = useSharedValue(0);
  const textOpacity = useSharedValue(0);
  const textTranslateY = useSharedValue(20);
  const planeProgress = useSharedValue(0);
  const planeScale = useSharedValue(0);

  useEffect(() => {
    // 1. Icon Card jumps in with a bouncy spring
    cardScale.value = withSpring(1, { damping: 12, stiffness: 90 });
    
    // 2. Text softly fades up from below
    textOpacity.value = withDelay(400, withTiming(1, { duration: 800 }));
    textTranslateY.value = withDelay(400, withTiming(0, { duration: 800, easing: Easing.out(Easing.back(1.5)) }));

    // 3. Plane enters the box, waits, then flies off and returns!
    planeScale.value = withSequence(
      withTiming(0, { duration: 0 }),
      withDelay(100, withSpring(1, { damping: 10, stiffness: 100 })),
      withDelay(800, withTiming(1.6, { duration: 1200 })),
      withTiming(1, { duration: 1200 })
    );

    planeProgress.value = withSequence(
      withTiming(0, { duration: 0 }),
      withDelay(1200, withTiming(1, {
        duration: 1200,
        easing: Easing.out(Easing.cubic),
      })),
      withTiming(0, {
        duration: 1200,
        easing: Easing.inOut(Easing.cubic),
      })
    );

    const timer = setTimeout(async () => {
      // 4. Redirect after animation completes playing
      if (user) {
        if (userProfile && !userProfile.isOnboarded) {
          router.replace("/SmartProfileScreen");
        } else {
          router.replace("/(tabs)");
        }
      } else {
        const hasOpenedBefore = await AsyncStorage.getItem("@hasOpenedBefore");
        if (hasOpenedBefore) {
          router.replace("/login");
        } else {
          await AsyncStorage.setItem("@hasOpenedBefore", "true");
          router.replace("/welcome");
        }
      }
    }, 2800);

    return () => clearTimeout(timer);
  }, [cardScale, textOpacity, textTranslateY, planeProgress, planeScale, user, userProfile, router]);

  const animatedPlaneStyle = useAnimatedStyle(() => {
    const translateX = interpolate(
      planeProgress.value,
      [0, 1],
      [0, screenWidth / 1.5],
    );
    const translateY = interpolate(
      planeProgress.value,
      [0, 1],
      [0, -screenHeight / 1.5],
    );
    const rotate = interpolate(
      planeProgress.value,
      [0, 1],
      [0, 45]
    );
    const opacity = interpolate(
      planeProgress.value,
      [0, 0.7, 1],
      [1, 1, 0],
    );

    return {
      opacity,
      transform: [
        { translateX }, 
        { translateY }, 
        { rotate: `${rotate}deg` },
        { scale: planeScale.value }
      ],
    };
  });

  const animatedCardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: cardScale.value }],
  }));

  const animatedTextStyle = useAnimatedStyle(() => ({
    opacity: textOpacity.value,
    transform: [{ translateY: textTranslateY.value }],
  }));

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.content}>
        <Animated.View style={[styles.iconCard, animatedCardStyle]}>
          <LinearGradient
            colors={["#EAEAEA", "#FFFFFF"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.innerIconContainer}
          >
            <Animated.View style={animatedPlaneStyle}>
              <FontAwesome5
                name="paper-plane"
                size={40}
                color={theme.colors.primaryGold}
              />
            </Animated.View>
          </LinearGradient>
        </Animated.View>
        <Animated.Text style={[styles.logoText, animatedTextStyle]}>AutoVoyage</Animated.Text>
        <Animated.View style={[styles.underline, animatedTextStyle]} />
      </View>
    </SafeAreaView>
  );
};
// Add the full StyleSheet for the SplashScreen here
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: 80,
  },
  iconCard: {
    width: 160,
    height: 160,
    backgroundColor: "white",
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.05,
    shadowRadius: 30,
    elevation: 10,
    position: "relative",
  },
  innerIconContainer: {
    width: 90,
    height: 90,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 40,
    color: theme.colors.textDark,
    marginTop: 30,
  },
  underline: {
    height: 3,
    width: 60,
    backgroundColor: theme.colors.primaryGold,
    marginTop: 8,
  },
});

export default SplashScreen;
