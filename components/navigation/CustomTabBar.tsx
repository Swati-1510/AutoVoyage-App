import React, { useEffect } from 'react';
import { View, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import theme from '../../constants/theme';

// Define a more specific type for the icon names
type MaterialCommunityIconName = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

const iconMapping: { [key: string]: MaterialCommunityIconName } = {
  index: 'home-outline',
  favorites: 'heart-outline',
  trips: 'briefcase-outline',
  profile: 'account-outline',
};
const activeIconMapping: { [key: string]: MaterialCommunityIconName } = {
  index: 'home',
  favorites: 'heart',
  trips: 'briefcase',
  profile: 'account',
};

// Animated Icon Component
const AnimatedTabIcon = ({ isFocused, iconName, color, tabWidth }: { isFocused: boolean, iconName: MaterialCommunityIconName, color: string, tabWidth: number }) => {
  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: withSpring(isFocused ? 1.25 : 1.0, { damping: 10, stiffness: 120 }) },
      ],
      top: withSpring(isFocused ? -10 : 0, { damping: 10, stiffness: 120 }),
    };
  });

  return (
    <Animated.View style={animatedStyle}>
      <MaterialCommunityIcons name={iconName} size={24} color={color} />
    </Animated.View>
  );
};

export const CustomTabBar = ({ state, descriptors, navigation }: BottomTabBarProps) => {
  if (!state) return null; // Defensive check

  const router = useRouter();
  const sliderPosition = useSharedValue(0);

  const { width: screenWidth } = Dimensions.get('window');
  const tabBarWidth = screenWidth * 0.9; // 90% of screen width as per styles.tabBar
  const tabWidth = tabBarWidth / state.routes.length;

  // Animate the slider whenever the active tab index changes
  useEffect(() => {
    sliderPosition.value = withSpring(state.index * tabWidth + tabWidth / 4, {
      damping: 35,
      stiffness: 110,
    });
  }, [state.index, sliderPosition]);

  const animatedSliderStyle = useAnimatedStyle(() => {
    const isAssistantActive = state.routes[state.index].name === 'assistant';
    return {
      transform: [{ translateX: sliderPosition.value }],
      opacity: withSpring(isAssistantActive ? 0 : 1),
    };
  });

  const isHiddenTabActive = state.routes[state.index].name === 'favorites' || state.routes[state.index].name === 'chat';

  if (isHiddenTabActive) {
    return null; // Hide the tab bar completely if favorites or chat tab is active
  }

  return (
    <View style={styles.container}>
      {/* The decorative "notch" that sits behind the central button */}
      <View style={styles.notch} />
      
      {/* The central gold "AI" button with a gradient */}
      <TouchableOpacity 
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          router.push('/chat');
        }}
        style={styles.centralButton}
      >
        <LinearGradient
          colors={['#EAD287', '#C5A24D']} // Lighter gold to darker gold
          style={styles.gradient}
        >
          <MaterialCommunityIcons name="compass-outline" size={26} color={theme.colors.textDark} />
        </LinearGradient>
      </TouchableOpacity>
      
      {/* Main Tab Bar Pill */}
      <View style={styles.tabBar}>
        {/* The Sliding Active Indicator */}
        <Animated.View style={[styles.activeIndicator, { width: tabWidth * 0.5 }, animatedSliderStyle]} />

        {state.routes.map((route: any, index: number) => {
          const isFocused = state.index === index;
          
          const onPress = () => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); // Haptic feedback on tap
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          if (route.name === 'chat') {
            return <View key={route.key} style={[styles.tabItem, { width: tabWidth }]} />;
          }

          const iconName = isFocused ? activeIconMapping[route.name] : iconMapping[route.name];
          const color = isFocused ? theme.colors.primaryGold : '#A0A0A0';

          return (
            <TouchableOpacity
              key={route.key}
              onPress={onPress}
              style={[styles.tabItem, { width: tabWidth }]}
            >
              <AnimatedTabIcon isFocused={isFocused} iconName={iconName} color={color} tabWidth={tabWidth} />
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 100,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: theme.colors.textDark,
    borderRadius: 50,
    marginHorizontal: 20,
    marginBottom: 25,
    height: 60,
    width: '90%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 10,
    alignItems: 'center',
    position: 'relative', // Needed for the absolute positioned slider
    zIndex: 0,
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
  },
  activeIndicator: {
    position: 'absolute',
    top: -2, // Adjust position to be more integrated with the tab bar top
    height: 4, // Make the indicator slightly taller for better visual blending
    backgroundColor: theme.colors.primaryGold,
    borderRadius: 20, // Match the tab bar's border radius for a continuous curved effect at corners
  },
  notch: {
    position: 'absolute',
    bottom: 58,
    width: 70,
    height: 35,
    backgroundColor: theme.colors.textDark,
    borderTopLeftRadius: 35,
    borderTopRightRadius: 35,
    zIndex: 1,
  },
  centralButton: {
    width: 56, // Slightly larger for more presence
    height: 56,
    borderRadius: 28,
    position: 'absolute',
    bottom: 35,
    shadowColor: theme.colors.primaryGold,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 15,
    zIndex: 2,
  },
  gradient: {
    width: '100%',
    height: '100%',
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
});