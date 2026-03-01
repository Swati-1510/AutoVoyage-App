import { Feather, FontAwesome5 } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ImageBackground,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import theme from "../../constants/theme";
import {
  Destination,
  getDestinationById,
} from "../../services/firebaseService";
import { getOptimizedUrl } from "../../utils/imageUtils";
import { getDestinationInfo } from "../../services/geminiService";

export default function TripDetailsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [destination, setDestination] = useState<Destination | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    const fetchDetails = async () => {
      if (!id || typeof id !== "string") return;
      try {
        setLoading(true);
        const data = await getDestinationById(id);
        
        // Dynamically fetch rich info if missing from database
        if (data && (!data.description || data.description.length < 50 || !data.highlights || data.highlights.length === 0)) {
          console.log("Fetching dynamic destination info for", data.title);
          const aiInfo = await getDestinationInfo(data.title);
          if (aiInfo) {
            data.description = aiInfo.description;
            data.highlights = aiInfo.highlights;
            if (aiInfo.rating) data.rating = aiInfo.rating;
          }
        }
        
        setDestination(data);
      } catch (error) {
        console.error("Error fetching destination details:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [id]);

  const handleBookNow = () => {
    if (!destination) return;

    // Construct mock flight object based on destination info
    const flight = {
      id: destination.id,
      airlineCode: "6E", // Example airline
      airlineName: "Indigo",
      departure: "DEL", // Assumption/Placeholder
      arrival: destination.title,
      departureTime: "10:00 AM",
      arrivalTime: "12:00 PM",
      price: destination.details?.price || "₹14,500",
      flightNo: "6E-1234",
      date: new Date(new Date().getFullYear(), 2, 20).toISOString(), // March 20th
    };

    const flightParam = encodeURIComponent(JSON.stringify(flight));
    router.push({
      pathname: "/booking-modal",
      params: { flightData: flightParam },
    });
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centerElements]}>
        <ActivityIndicator size="large" color={theme.colors.primaryGold} />
      </View>
    );
  }

  if (!destination) {
    return (
      <View style={[styles.container, styles.centerElements]}>
        <Feather name="map" size={48} color={theme.colors.textGray} />
        <Text style={styles.errorText}>Destination not found.</Text>
        <TouchableOpacity
          style={styles.backButtonFallback}
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>GO BACK</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
        {/* Floating Header & Hero Image */}
        <ImageBackground
          source={{
            uri: getOptimizedUrl(destination.image, destination.title),
          }}
          style={styles.heroImage}
        >
          <LinearGradient
            colors={["rgba(0,0,0,0.3)", "rgba(0,0,0,0.1)", "rgba(0,0,0,0.95)"]}
            style={styles.gradientOverlay}
          />

          <View style={[styles.floatingHeader, { top: insets.top || 20 }]}>
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => router.back()}
            >
              <Feather name="arrow-left" size={24} color="#FFF" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => setIsFavorite(!isFavorite)}
            >
              <FontAwesome5
                name="heart"
                solid={isFavorite}
                size={22}
                color={isFavorite ? "#E63946" : "#FFF"}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.heroTitleContainer}>
            {destination.category && (
              <View style={styles.categoryPill}>
                <Text style={styles.categoryText}>
                  {destination.category.toUpperCase()}
                </Text>
              </View>
            )}
            <Text style={styles.heroTitle}>{destination.title}</Text>
          </View>
        </ImageBackground>

        {/* Content Sheet */}
        <View style={styles.contentSheet}>
          {/* Key Stats Row */}
          <View style={styles.statsRow}>
            {destination.details?.nights && (
              <View style={styles.statTag}>
                <Feather
                  name="moon"
                  size={16}
                  color={theme.colors.primaryGold}
                />
                <Text style={styles.statText}>
                  {destination.details.nights}
                </Text>
              </View>
            )}
            {destination.details?.travelTime && (
              <View style={styles.statTag}>
                <Feather
                  name="clock"
                  size={16}
                  color={theme.colors.primaryGold}
                />
                <Text style={styles.statText}>
                  {destination.details.travelTime}
                </Text>
              </View>
            )}
            {destination.details?.flight && (
              <View style={styles.statTag}>
                <FontAwesome5
                  name="plane"
                  size={15}
                  color={theme.colors.primaryGold}
                />
                <Text style={styles.statText}>
                  {destination.details.flight}
                </Text>
              </View>
            )}
            {destination.rating && (
              <View style={styles.statTag}>
                <Feather
                  name="star"
                  size={16}
                  color={theme.colors.primaryGold}
                />
                <Text style={styles.statText}>{destination.rating}/5.0</Text>
              </View>
            )}
          </View>

          {/* Description */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About the Destination</Text>
            <Text style={styles.descriptionText}>
              {destination.description ||
                `Discover the beauty and luxury behind ${destination.title}. AutoVoyage provides top-tier curated paths for travelers looking to experience this destination in its purest essence.`}
            </Text>
          </View>

          {/* Highlights */}
          {destination.highlights && destination.highlights.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Trip Highlights</Text>
              {destination.highlights.map((highlight, index) => (
                <View key={index} style={styles.highlightRow}>
                  <View style={styles.bulletDot} />
                  <Text style={styles.highlightText}>{highlight}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Spacer for sticky footer */}
          <View style={{ height: 100 }} />
        </View>
      </ScrollView>

      {/* Sticky Footer */}
      <View
        style={[styles.stickyFooter, { paddingBottom: insets.bottom + 20 }]}
      >
        <View style={styles.priceContainer}>
          <Text style={styles.priceLabel} numberOfLines={1}>
            Total Package Price
          </Text>
          <Text
            style={styles.priceValue}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {destination.details?.price || "₹0"}
            <Text style={styles.priceSuffix}> / person</Text>
          </Text>
        </View>

        <TouchableOpacity style={styles.bookButton} onPress={handleBookNow}>
          <LinearGradient
            colors={[theme.colors.primaryGold, "#C6A052"]}
            style={styles.bookButtonGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Text style={styles.bookButtonText}>BOOK NOW</Text>
            <Feather name="arrow-right" size={18} color="white" />
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  centerElements: {
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  heroImage: {
    width: "100%",
    height: 380, // Approx 40% height visually
    justifyContent: "space-between",
  },
  gradientOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  floatingHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    zIndex: 10,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  heroTitleContainer: {
    paddingHorizontal: 20,
    paddingBottom: 45, // Space for the overlapping sheet
  },
  categoryPill: {
    backgroundColor: "rgba(255,255,255,0.15)",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    alignSelf: "flex-start",
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.4)",
  },
  categoryText: {
    color: "#FFF",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 2,
  },
  heroTitle: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 44,
    color: "#FFFFFF",
    textShadowColor: "rgba(0, 0, 0, 0.6)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
    lineHeight: 52,
  },
  contentSheet: {
    flex: 1,
    backgroundColor: "#FDFBF7",
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    marginTop: -40,
    paddingTop: 40,
    paddingHorizontal: 28,
  },
  statsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 35,
  },
  statTag: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F7F5F0",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
  },
  statText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: "700",
    color: "#4A3B32",
  },
  section: {
    marginBottom: 35,
  },
  sectionTitle: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 26,
    color: "#4A3B32",
    marginBottom: 16,
    letterSpacing: 0.5,
  },
  descriptionText: {
    fontSize: 16,
    color: "#7E756D",
    lineHeight: 28,
    letterSpacing: 0.3,
  },
  highlightRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 16,
    backgroundColor: "#F9F9F9",
    padding: 16,
    borderRadius: 12,
  },
  bulletDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.colors.primaryGold,
    marginTop: 6,
    marginRight: 16,
  },
  highlightText: {
    flex: 1,
    fontSize: 15,
    color: theme.colors.textDark,
    lineHeight: 22,
    fontWeight: "500",
  },
  stickyFooter: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.05)",
  },
  priceContainer: {
    flex: 1,
    marginRight: 12,
  },
  priceLabel: {
    fontSize: 12,
    color: "#9A938C",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 4,
    fontWeight: "700",
  },
  priceValue: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 30,
    color: "#3D2B1F",
  },
  priceSuffix: {
    fontFamily: "System",
    fontSize: 16,
    color: "#7E756D",
    fontWeight: "500",
  },
  bookButton: {
    shadowColor: theme.colors.primaryGold,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
    flexShrink: 0,
  },
  bookButtonGradient: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 16,
  },
  bookButtonText: {
    color: "#FFF",
    fontSize: 14,
    fontWeight: "bold",
    letterSpacing: 1.2,
    marginRight: 6,
  },
  errorText: {
    marginTop: 16,
    fontSize: 18,
    fontFamily: "PlayfairDisplay_700Bold",
    color: theme.colors.textDark,
  },
  backButtonFallback: {
    marginTop: 20,
    padding: 12,
    borderWidth: 1,
    borderColor: theme.colors.primaryGold,
    borderRadius: 8,
  },
  backButtonText: {
    color: theme.colors.primaryGold,
    fontWeight: "bold",
    letterSpacing: 1,
  },
});
