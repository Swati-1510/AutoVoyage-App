import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  ImageBackground,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import theme from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import {
  Destination,
  addFavorite,
  getAllDestinations,
  getFavoriteDestinationIds,
  removeFavorite,
} from "../../services/firebaseService";
import { getOptimizedUrl } from "../../utils/imageUtils"; // Import from new utility

export default function HomeScreen() {
  const router = useRouter();
  const { user, userProfile, refreshFavorites } = useAuth();

  // Dynamic greeting based on time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
  };

  // Greeting emoji based on time
  const getEmoji = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "☀️";
    if (hour < 17) return "🌤️";
    return "🌙";
  };

  const firstName =
    userProfile?.profile?.legalName?.split(" ")[0] ||
    userProfile?.fullName?.split(" ")[0] ||
    "Traveller";
  const [trending, setTrending] = useState<Destination[]>([]);
  const [weekend, setWeekend] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      const allDestinations = await getAllDestinations();
      const trendingData = allDestinations.filter(
        (item) => item.category === "trending",
      );
      const weekendData = allDestinations.filter(
        (item) => item.category === "weekend",
      );
      setTrending(trendingData);
      setWeekend(weekendData);
      setLoading(false);
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (user?.uid) {
      const fetchFavorites = async () => {
        const ids = await getFavoriteDestinationIds(user.uid);
        setFavoriteIds(ids);
      };
      fetchFavorites();
    } else {
      setFavoriteIds([]); // Clear favorites if no user is logged in
    }
  }, [user]);

  const handleToggleFavorite = useCallback(
    async (destinationId: string, isCurrentlyFavorited: boolean) => {
      if (!user?.uid) {
        console.log("User not logged in. Cannot toggle favorite.");
        router.push("/login"); // Redirect to login if not authenticated
        return;
      }

      try {
        if (isCurrentlyFavorited) {
          await removeFavorite(user.uid, destinationId);
          setFavoriteIds((prev) => prev.filter((id) => id !== destinationId));
        } else {
          await addFavorite(user.uid, destinationId);
          setFavoriteIds((prev) => [...prev, destinationId]);
        }
        await refreshFavorites(); // Call refreshFavorites after successful toggle
      } catch (error) {
        console.error("Failed to toggle favorite:", error);
      }
    },
    [user, router, refreshFavorites], // Add refreshFavorites to dependencies
  );

  const renderTrendingItem = ({ item }: { item: Destination }) => {
    const isFavorited = favoriteIds.includes(item.id);

    return (
      <TouchableOpacity
        onPress={() => router.push(`/trip/${item.id}`)}
        style={styles.trendingCard}
      >
        <ImageBackground
          source={{ uri: getOptimizedUrl(item.image, item.title) }}
          style={styles.trendingImage}
          imageStyle={{ borderRadius: 24 }}
        >
          <TouchableOpacity
            onPress={() => handleToggleFavorite(item.id, isFavorited)}
            style={styles.heartIcon}
          >
            <MaterialCommunityIcons
              name={isFavorited ? "heart" : "heart-outline"}
              size={20}
              color="white"
            />
          </TouchableOpacity>
          <View style={styles.pricePill}>
            <Text style={styles.priceText}>
              STARTING AT {item.details?.price}
            </Text>
          </View>
        </ImageBackground>
        <View style={styles.trendingDetails}>
          <Text style={styles.trendingTitle}>{item.title}</Text>
          <View style={styles.trendingInfoContainer}>
            <MaterialCommunityIcons
              name="airplane"
              size={14}
              color={theme.colors.textGray}
            />
            <Text style={styles.trendingInfo}>
              {item.details?.flight} • {item.details?.nights}
            </Text>
          </View>
          <View style={styles.exploreContainer}>
            <Text style={styles.exploreText}>EXPLORE {">"}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: theme.colors.background,
        }}
      >
        <ActivityIndicator size="large" color={theme.colors.primaryGold} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.headerWelcome}>WELCOME BACK</Text>
            <Text style={styles.headerName}>
              {getGreeting()}, {firstName} {getEmoji()}
            </Text>
          </View>
        </View>
        <TouchableOpacity
          onPress={() => router.push("/chat")}
          style={styles.searchBar}
        >
          <MaterialCommunityIcons
            name="star-four-points-outline"
            size={24}
            color={theme.colors.primaryGold}
          />
          <Text style={styles.searchText}>Ask AI to plan a trip...</Text>
          <Feather name="mic" size={20} color={theme.colors.textDark} />
        </TouchableOpacity>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Trending Now</Text>
          <TouchableOpacity
            onPress={() =>
              router.push({
                pathname: "/category/[name]",
                params: { name: "Trending" },
              })
            }
          >
            <Text style={styles.seeAllText}>SEE ALL</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={trending}
          renderItem={renderTrendingItem}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingLeft: 20, paddingBottom: 10 }}
        />
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Weekend Getaways</Text>
        </View>
        <View style={styles.getawayGrid}>
          {weekend.length > 0 && (
            <TouchableOpacity style={styles.getawayCard}>
              <ImageBackground
                source={{
                  uri: getOptimizedUrl(weekend[0].image, weekend[0].title),
                }}
                style={styles.getawayImage}
                imageStyle={{ borderRadius: 20 }}
              >
                <LinearGradient
                  colors={["transparent", "rgba(0,0,0,0.6)"]}
                  style={styles.getawayOverlay}
                />
                <View style={styles.durationPill}>
                  <Feather name="truck" size={12} color="white" />
                  <Text style={styles.durationText}>
                    {" "}
                    {weekend[0].details?.travelTime}
                  </Text>
                </View>
                <View style={styles.getawayTextContainer}>
                  <Text style={styles.getawayTitle}>{weekend[0].title}</Text>
                  <Text style={styles.getawayCost}>
                    {weekend[0].details?.cost}
                  </Text>
                </View>
              </ImageBackground>
            </TouchableOpacity>
          )}
          {weekend.length > 1 && (
            <TouchableOpacity style={styles.getawayCard}>
              <ImageBackground
                source={{
                  uri: getOptimizedUrl(weekend[1].image, weekend[1].title),
                }}
                style={styles.getawayImage}
                imageStyle={{ borderRadius: 20 }}
              >
                <LinearGradient
                  colors={["transparent", "rgba(0,0,0,0.6)"]}
                  style={styles.getawayOverlay}
                />
                <View style={styles.durationPill}>
                  <MaterialCommunityIcons
                    name="airplane"
                    size={12}
                    color="white"
                  />
                  <Text style={styles.durationText}>
                    {" "}
                    {weekend[1].details?.travelTime}
                  </Text>
                </View>
                <View style={styles.getawayTextContainer}>
                  <Text style={styles.getawayTitle}>{weekend[1].title}</Text>
                  <Text style={styles.getawayCost}>
                    {weekend[1].details?.cost}
                  </Text>
                </View>
              </ImageBackground>
            </TouchableOpacity>
          )}
          {weekend.length > 2 && (
            <TouchableOpacity style={styles.getawayCard}>
              <ImageBackground
                source={{
                  uri: getOptimizedUrl(weekend[2].image, weekend[2].title),
                }}
                style={styles.getawayImage}
                imageStyle={{ borderRadius: 20 }}
              >
                <LinearGradient
                  colors={["transparent", "rgba(0,0,0,0.6)"]}
                  style={styles.getawayOverlay}
                />
                <View style={styles.durationPill}>
                  <Feather name="truck" size={12} color="white" />
                  <Text style={styles.durationText}>
                    {" "}
                    {weekend[2].details?.travelTime}
                  </Text>
                </View>
                <View style={styles.getawayTextContainer}>
                  <Text style={styles.getawayTitle}>{weekend[2].title}</Text>
                  <Text style={styles.getawayCost}>
                    {weekend[2].details?.cost}
                  </Text>
                </View>
              </ImageBackground>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[styles.getawayCard, styles.viewAllCard]}
            onPress={() => router.push("/explore")}
          >
            <View style={styles.viewAllIconContainer}>
              <Feather
                name="compass"
                size={24}
                color={theme.colors.primaryGold}
              />
            </View>
            <Text style={styles.viewAllText}>View All{"\n"}Destinations</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ... ALL YOUR STYLES FROM THE PREVIOUS RESPONSE GO HERE ...
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 10,
    marginBottom: 20,
  },
  headerTextContainer: {},
  headerWelcome: {
    fontSize: 12,
    color: theme.colors.textGray,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  headerName: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 20,
    color: theme.colors.textDark,
    marginTop: 4,
  },
  notificationButton: {
    backgroundColor: "white",
    width: 44,
    height: 44,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 5,
  },
  notificationDot: {
    position: "absolute",
    top: 12,
    right: 14,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "red",
    borderWidth: 1.5,
    borderColor: "white",
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    borderRadius: 30,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginHorizontal: 20,
    marginBottom: 20,
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 5,
  },
  searchText: { flex: 1, marginLeft: 10, color: "#B0B0B0", fontSize: 14 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 15,
    marginTop: 15,
  },
  sectionTitle: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 18,
    color: theme.colors.textDark,
  },
  seeAllText: {
    color: theme.colors.primaryGold,
    fontWeight: "bold",
  },
  trendingCard: {
    marginRight: 15,
    width: 250,
    height: 410,
    backgroundColor: "white",
    borderRadius: 24,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  trendingImage: {
    width: 250,
    height: 270,
    justifyContent: "space-between",
    padding: 15,
  },
  heartIcon: {
    alignSelf: "flex-end",
    backgroundColor: "rgba(255,255,255,0.3)",
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  pricePill: {
    backgroundColor: theme.colors.primaryGold,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  priceText: { color: theme.colors.textDark, fontWeight: "bold", fontSize: 12 },
  trendingDetails: { padding: 20 },
  trendingTitle: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 18,
    color: theme.colors.textDark,
  },
  trendingInfoContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 8,
  },
  trendingInfo: { color: theme.colors.textGray, marginLeft: 8 },
  exploreContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
  },
  exploreText: { color: theme.colors.secondaryGreen, fontWeight: "bold" },
  getawayGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  getawayCard: {
    width: "48%",
    aspectRatio: 0.8,
    marginBottom: 15,
    borderRadius: 20,
    overflow: "hidden",
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    backgroundColor: "white",
  },
  getawayImage: { flex: 1, justifyContent: "space-between", padding: 12 },
  getawayOverlay: { ...StyleSheet.absoluteFillObject },
  durationPill: {
    position: "absolute",
    top: 12,
    right: 12,
    backgroundColor: "rgba(0,0,0,0.4)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "center",
  },
  durationText: { color: "white", fontSize: 12, fontWeight: "600" },
  getawayTextContainer: {
    alignSelf: "flex-start",
    position: "absolute",
    bottom: 12,
    left: 12,
  },
  getawayTitle: {
    color: "white",
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 18,
  },
  getawayCost: {
    color: "white",
    fontSize: 12,
    marginTop: 4,
    fontWeight: "600",
  },
  framedCard: {
    width: "48%",
    aspectRatio: 0.8,
    marginBottom: 15,
    borderRadius: 20,
    backgroundColor: "#F0EBE0",
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  framedImage: { width: "80%", height: "65%", borderRadius: 10 },
  framedTextContainer: { marginTop: 10, alignItems: "center" },
  framedTitle: {
    color: theme.colors.textDark,
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 18,
  },
  framedCost: {
    color: theme.colors.textGray,
    fontSize: 12,
    marginTop: 4,
    fontWeight: "600",
  },
  viewAllCard: {
    backgroundColor: "white",
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: theme.colors.primaryGold,
    alignItems: "center",
    justifyContent: "center",
  },
  viewAllIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: theme.colors.primaryGold + "20",
    alignItems: "center",
    justifyContent: "center",
  },
  viewAllText: {
    textAlign: "center",
    color: theme.colors.textDark,
    fontWeight: "600",
    marginTop: 10,
  },
});
