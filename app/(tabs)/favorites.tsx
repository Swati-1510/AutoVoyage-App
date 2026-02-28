import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  ImageBackground,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { NotesPanel } from "../../components/ui/NotesPanel";
import { PolaroidCard } from "../../components/ui/PolaroidCard";
import theme from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import {
  Destination,
  getFavoritedDestinations,
  removeFavorite,
} from "../../services/firebaseService"; // Import from firebaseService
import { getOptimizedUrl } from "../../utils/imageUtils";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_WIDTH = 280;
const GAP_HORIZONTAL = 40; // Distance between cards
const ITEM_WIDTH = CARD_WIDTH + GAP_HORIZONTAL; // Total width of a card including its margin

export default function FavoritesScreen() {
  const {
    user, // Need user to fetch user-specific favorites
    wishlistLoading,
    wishlistNotes,
    updateWishlistNote,
  } = useAuth();

  const [favoritedDestinations, setFavoritedDestinations] = useState<
    Destination[]
  >([]);
  const [loadingFavorites, setLoadingFavorites] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const viewabilityConfig = { viewAreaCoveragePercentThreshold: 50 };
  const onViewableItemsChanged = useCallback(({ viewableItems }: any) => {
    if (viewableItems.length > 0 && viewableItems[0].index !== undefined) {
      setCurrentIndex(viewableItems[0].index);
    }
  }, []);

  const router = useRouter(); // Initialize useRouter

  useEffect(() => {
    const fetchUserFavorites = async () => {
      if (user?.uid) {
        setLoadingFavorites(true);
        try {
          const favorites = await getFavoritedDestinations(user.uid);
          setFavoritedDestinations(favorites);
        } catch (error) {
          console.error("Error fetching user's favorited destinations:", error);
          setFavoritedDestinations([]);
        } finally {
          setLoadingFavorites(false);
        }
      } else {
        setFavoritedDestinations([]);
        setLoadingFavorites(false);
      }
    };

    fetchUserFavorites();
  }, [user]); // initial load on mount / user change

  useFocusEffect(
    useCallback(() => {
      if (user?.uid) {
        setLoadingFavorites(true);
        getFavoritedDestinations(user.uid)
          .then((favorites) => setFavoritedDestinations(favorites))
          .catch(() => setFavoritedDestinations([]))
          .finally(() => setLoadingFavorites(false));
      }
    }, [user])
  );

  const handleRemoveFavorite = useCallback(
    async (destinationId: string) => {
      if (!user?.uid) return;

      try {
        await removeFavorite(user.uid, destinationId);
        // Optimistically update UI
        setFavoritedDestinations((prev) =>
          prev.filter((dest) => dest.id !== destinationId),
        );
        // Also clear the note for this item
        updateWishlistNote(destinationId, "");
      } catch (error) {
        console.error("Failed to remove favorite:", error);
        // Revert UI if error, or show a toast
      }
    },
    [user, updateWishlistNote],
  );

  const currentItem = favoritedDestinations[currentIndex];

  // Animation for dynamic edge glow hint
  const glowAnimWidth = useSharedValue(0);
  const glowAnimOpacity = useSharedValue(0);

  useEffect(() => {
    // Only show the glow animation if there's more than one item
    if (favoritedDestinations.length > 1) {
      glowAnimWidth.value = withSequence(
        withDelay(
          500,
          withTiming(5, { duration: 400, easing: Easing.out(Easing.ease) }),
        ), // Expand
        withTiming(0, { duration: 300, easing: Easing.in(Easing.ease) }), // Contract
      );
      glowAnimOpacity.value = withSequence(
        withDelay(
          500,
          withTiming(0.7, { duration: 400, easing: Easing.out(Easing.ease) }),
        ), // Fade in
        withTiming(0, { duration: 300, easing: Easing.in(Easing.ease) }), // Fade out
      );
    }
  }, [favoritedDestinations.length]); // Re-run if item count changes

  const animatedGlowStyle = useAnimatedStyle(() => {
    return {
      width: glowAnimWidth.value,
      opacity: glowAnimOpacity.value,
    };
  });

  const handleShareAll = async () => {
    if (favoritedDestinations.length === 0) return;
    try {
      const destinationTitles = favoritedDestinations
        .map((item) => item.title)
        .join(", ");
      const message = `Check out my travel wishlist: ${destinationTitles}! I'm planning my next adventure with AutoVoyage.`;
      console.log("Share initiated:", { message });
      await Share.share({
        message: message,
      });
      console.log("Share successful.");
    } catch (error) {
      console.error("Error sharing wishlist:", error);
    }
  };

  if (loadingFavorites || wishlistLoading) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.loadingContent}>
          <ActivityIndicator size="large" color={theme.colors.primaryGold} />
        </View>
      </SafeAreaView>
    );
  }

  if (favoritedDestinations.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.content}>
          <View style={styles.iconContainer}>
            <Feather name="wind" size={32} color={theme.colors.primaryGold} />
          </View>
          <Text style={styles.title}>Your journal is empty</Text>
          <Text style={styles.subtitle}>
            Let your dreams take flight. Add destinations to your wishlist to
            begin your story.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container}>
      <ImageBackground
        source={{
          uri: getOptimizedUrl(currentItem?.image, currentItem?.title || ""),
        }}
        style={styles.backgroundImage}
        blurRadius={20}
      >
        <SafeAreaView style={styles.container} edges={["top"]}>
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => {
                if (router.canGoBack()) router.back();
                else router.replace("/(tabs)");
              }}
              style={styles.backButton}
            >
              <MaterialCommunityIcons
                name="arrow-left"
                size={24}
                color={"white"}
              />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>My Wishlist</Text>
            <TouchableOpacity
              onPress={handleShareAll}
              style={styles.shareAllButton}
            >
              <MaterialCommunityIcons
                name="share-variant"
                size={24}
                color={"white"}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.flatListContainer}>
            <FlatList
              style={{ marginTop: -70 }} // Adjust this value as needed
              data={favoritedDestinations}
              renderItem={({ item, index }) => (
                <PolaroidCard
                  item={item}
                  onRemove={handleRemoveFavorite}
                  style={{ marginHorizontal: GAP_HORIZONTAL / 2 }}
                />
              )}
              keyExtractor={(item) => item.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.carouselContainer}
              snapToInterval={ITEM_WIDTH}
              decelerationRate="fast"
              onViewableItemsChanged={onViewableItemsChanged}
              viewabilityConfig={viewabilityConfig}
              getItemLayout={(_, index) => ({
                length: ITEM_WIDTH,
                offset: ITEM_WIDTH * index,
                index,
              })}
            />
            {/* Dynamic Edge Glow Indicator */}
            {favoritedDestinations.length > 1 && (
              <Animated.View
                style={[styles.glowIndicator, animatedGlowStyle]}
              />
            )}
          </View>

          {currentItem && (
            <NotesPanel
              key={currentItem.id} // Ensure panel re-renders for new item
              itemId={currentItem.id}
              note={wishlistNotes[currentItem.id] || ""}
              onNoteChange={updateWishlistNote}
            />
          )}
        </SafeAreaView>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backgroundImage: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    zIndex: 10,
  },
  headerTitle: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 24,
    color: "white",
    textShadowColor: "rgba(0, 0, 0, 0.5)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  backButton: {
    padding: 8,
    // Add any specific styling for the back button if needed
  },
  shareAllButton: {
    padding: 8,
    backgroundColor: "rgba(0,0,0,0.3)",
    borderRadius: 20,
  },
  flatListContainer: {
    flex: 1, // Take up available vertical space
    position: "relative", // Establish positioning context for children
  },
  carouselContainer: {
    paddingHorizontal: (SCREEN_WIDTH - ITEM_WIDTH) / 2,
    alignItems: "center",
    flexGrow: 1,
  },
  glowIndicator: {
    position: "absolute",
    right: 0, // Position at the right edge
    top: 0,
    bottom: 0,
    backgroundColor: theme.colors.primaryGold, // Subtle glow color
    zIndex: 5, // Ensure it's above the FlatList but below header/notes
    borderRadius: 5, // Slightly rounded edges
  },
  loadingContent: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    backgroundColor: theme.colors.background,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "white",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
  },
  title: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 22,
    color: theme.colors.textDark,
    textAlign: "center",
  },
  subtitle: {
    color: theme.colors.textGray,
    textAlign: "center",
    marginTop: 10,
    lineHeight: 22,
    fontSize: 16,
  },
});
