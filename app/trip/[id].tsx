import { Feather, Ionicons } from "@expo/vector-icons";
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
            colors={["rgba(0,0,0,0.5)", "transparent", "rgba(0,0,0,0.8)"]}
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
              <Ionicons
                name={isFavorite ? "heart" : "heart-outline"}
                size={24}
                color={isFavorite ? "#E63946" : "#FFF"}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.heroTitleContainer}>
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
        <View>
          <Text style={styles.priceLabel}>Total Price</Text>
          <Text style={styles.priceValue}>
            {destination.details?.price || "₹0"}
          </Text>
        </View>

        <TouchableOpacity style={styles.bookButton} onPress={handleBookNow}>
          <Text style={styles.bookButtonText}>BOOK NOW</Text>
          <Feather name="arrow-right" size={18} color="white" />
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
    paddingBottom: 40, // Space for the overlapping sheet
  },
  heroTitle: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 36,
    color: "#FFFFFF",
    textShadowColor: "rgba(0, 0, 0, 0.75)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 10,
  },
  contentSheet: {
    flex: 1,
    backgroundColor: theme.colors.background,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    marginTop: -30,
    paddingTop: 30,
    paddingHorizontal: 24,
  },
  statsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 30,
  },
  statTag: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9F9F9",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#EEF0F2",
  },
  statText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: "600",
    color: theme.colors.textDark,
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 20,
    color: theme.colors.textDark,
    marginBottom: 16,
  },
  descriptionText: {
    fontSize: 15,
    color: theme.colors.textGray,
    lineHeight: 24,
    letterSpacing: 0.2,
  },
  highlightRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: theme.colors.primaryGold,
    marginTop: 8,
    marginRight: 12,
  },
  highlightText: {
    flex: 1,
    fontSize: 15,
    color: theme.colors.textDark,
    lineHeight: 22,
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
    paddingHorizontal: 24,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 15,
  },
  priceLabel: {
    fontSize: 12,
    color: theme.colors.textGray,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 4,
  },
  priceValue: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 24,
    color: theme.colors.textDark,
  },
  bookButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.primaryGold,
    paddingHorizontal: 28,
    paddingVertical: 16,
    borderRadius: 16,
    shadowColor: theme.colors.primaryGold,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  bookButtonText: {
    color: "#FFF",
    fontSize: 14,
    fontWeight: "bold",
    letterSpacing: 1,
    marginRight: 8,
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
