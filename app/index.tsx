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
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
  interpolate,
} from "react-native-reanimated";
import theme from "../constants/theme";
import { LinearGradient } from "expo-linear-gradient";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

const SplashScreen = () => {
  const router = useRouter();
  const animationProgress = useSharedValue(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      // CHANGE THIS LINE: Redirect to welcome, not login
    }, 2000); 

    animationProgress.value = withTiming(1, {
      duration: 1800,
      easing: Easing.inOut(Easing.quad),
    });

    return () => clearTimeout(timer);
  }, [animationProgress, router]);

  const animatedPlaneStyle = useAnimatedStyle(() => {
    const translateX = interpolate(
      animationProgress.value,
      [0, 1],
      [0, screenWidth / 2 + 50],
    );
    const translateY = interpolate(
      animationProgress.value,
      [0, 1],
      [0, -screenHeight / 2 - 50],
    );
    const rotate = interpolate(animationProgress.value, [0, 1], [-20, 45]);
    const opacity = interpolate(
      animationProgress.value,
      [0, 0.7, 1],
      [1, 1, 0],
    );
    return {
      opacity,
      transform: [{ translateX }, { translateY }, { rotate: `${rotate}deg` }],
    };
  });

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.content}>
        <View style={styles.iconCard}>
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
        </View>
        <Text style={styles.logoText}>AutoVoyage</Text>
        <View style={styles.underline} />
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
