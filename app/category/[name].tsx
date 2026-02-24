import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { collection, getDocs, orderBy, query, where } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ImageBackground,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, { FadeInUp } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { db } from "../../firebase/config";
import { Destination } from "../../services/firebaseService";
import { getOptimizedUrl } from "../../utils/imageUtils";

export default function CategoryMasonryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { name } = useLocalSearchParams();
  const categoryName = typeof name === "string" ? name : "Category";

  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDestinations = async () => {
      try {
        setLoading(true);
        const categoryToFetch = categoryName.toLowerCase();

        const q = query(
          collection(db, "destinations"),
          where("category", "==", categoryToFetch),
          orderBy("order", "asc"),
        );

        const querySnapshot = await getDocs(q);
        const fetchedDestinations: Destination[] = [];
        querySnapshot.forEach((doc) => {
          fetchedDestinations.push({
            id: doc.id,
            ...doc.data(),
          } as Destination);
        });

        setDestinations(fetchedDestinations);
      } catch (error) {
        console.error("Error fetching destinations:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDestinations();
  }, [categoryName]);

  // Split data into two columns for the staggered masonry effect
  const leftColumn = destinations.filter((_, index) => index % 2 === 0);
  const rightColumn = destinations.filter((_, index) => index % 2 !== 0);

  const renderMasonryCard = (
    item: Destination,
    index: number,
    isLeft: boolean,
  ) => {
    // Determine alternating heights to create the visual stagger
    const height = isLeft
      ? index % 2 === 0
        ? 280
        : 360
      : index % 2 === 0
        ? 360
        : 280;

    return (
      <Animated.View
        key={item.id}
        entering={FadeInUp.delay(index * 150)
          .springify()
          .damping(14)}
        style={[styles.animatedCardContainer, { height }]}
      >
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => router.push(`/trip/${item.id}`)}
          style={styles.cardContainer}
        >
          <ImageBackground
            source={{ uri: getOptimizedUrl(item.image, item.title) }}
            style={styles.cardImage}
            imageStyle={{ borderRadius: 24 }}
          >
            <LinearGradient
              colors={["transparent", "rgba(0,0,0,0.4)", "rgba(0,0,0,0.95)"]}
              style={styles.cardGradient}
            >
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>{item.title}</Text>

                <View style={styles.locationContainer}>
                  <Feather name="map-pin" size={14} color="#E0E0E0" />
                  <Text style={styles.locationText} numberOfLines={1}>
                    {item.title}
                  </Text>
                </View>

                {(item.details?.price || item.details?.cost) && (
                  <View style={styles.pricePill}>
                    <Text style={styles.cardPrice}>
                      FROM {item.details.price || item.details.cost}
                    </Text>
                  </View>
                )}
              </View>
            </LinearGradient>
          </ImageBackground>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Scrollable Content */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + 100 },
        ]}
      >
        <Animated.View
          entering={FadeInUp.delay(100).springify()}
          style={styles.heroTextContainer}
        >
          <Text style={styles.heroTitle}>Explore</Text>
          <Text style={styles.heroCategory}>{categoryName}</Text>
          <Text style={styles.heroSubtitle}>
            A curated selection of our finest {categoryName.toLowerCase()}{" "}
            experiences, designed for the discerning traveler.
          </Text>
        </Animated.View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#C5A24D" />
          </View>
        ) : destinations.length === 0 ? (
          <Animated.View entering={FadeInUp} style={styles.emptyContainer}>
            <Feather name="compass" size={48} color="#C5A24D" />
            <Text style={styles.emptyText}>No destinations found.</Text>
          </Animated.View>
        ) : (
          <View style={styles.masonryGrid}>
            <View style={styles.masonryColumn}>
              {leftColumn.map((item, i) => renderMasonryCard(item, i, true))}
            </View>
            <View style={styles.masonryColumn}>
              {rightColumn.map((item, i) => renderMasonryCard(item, i, false))}
            </View>
          </View>
        )}
      </ScrollView>

      {/* Floating Header */}
      <View
        style={[
          styles.floatingHeader,
          {
            height: insets.top + 60,
            paddingTop: insets.top,
          },
        ]}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Feather name="arrow-left" size={24} color="#1A1A1A" />
        </TouchableOpacity>
        <Text style={styles.headerCompactTitle}>{categoryName}</Text>
        <TouchableOpacity style={styles.searchButton}>
          <Feather name="search" size={20} color="#1A1A1A" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAFAFA", // Very slightly off-white pattern
  },
  floatingHeader: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    zIndex: 10,
    backgroundColor: "rgba(255, 255, 255, 0.98)", // Solid, slightly transparent
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.04)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#F0F0F0",
    justifyContent: "center",
    alignItems: "center",
  },
  headerCompactTitle: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 20,
    color: "#1A1A1A",
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  searchButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#F0F0F0",
    justifyContent: "center",
    alignItems: "center",
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 80,
  },
  heroTextContainer: {
    marginBottom: 40,
    paddingHorizontal: 4,
  },
  heroTitle: {
    fontSize: 16,
    color: "#C5A24D", // Gold highlight
    textTransform: "uppercase",
    letterSpacing: 3,
    marginBottom: 8,
    fontWeight: "700",
  },
  heroCategory: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 52,
    color: "#111",
    lineHeight: 56,
    marginBottom: 16,
  },
  heroSubtitle: {
    fontSize: 16,
    color: "#666",
    lineHeight: 26,
    paddingRight: 40,
  },
  masonryGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  masonryColumn: {
    width: "48%",
  },
  animatedCardContainer: {
    width: "100%",
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
  cardContainer: {
    width: "100%",
    height: "100%",
    borderRadius: 24,
    backgroundColor: "#FFF",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.04)",
    overflow: "hidden",
  },
  cardImage: {
    width: "100%",
    height: "100%",
    justifyContent: "flex-end",
  },
  cardGradient: {
    height: "65%",
    justifyContent: "flex-end",
    padding: 16,
  },
  cardContent: {
    gap: 4,
  },
  cardTitle: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 22,
    color: "#FFF",
    textShadowColor: "rgba(0,0,0,0.8)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
    marginBottom: 2,
  },
  locationContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  locationText: {
    color: "#E0E0E0",
    fontSize: 13,
    marginLeft: 6,
    fontWeight: "500",
    textShadowColor: "rgba(0,0,0,0.6)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  pricePill: {
    backgroundColor: "#C5A24D", // Primary Gold
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 4,
  },
  cardPrice: {
    fontSize: 11,
    fontWeight: "800",
    color: "#FFF",
    letterSpacing: 0.8,
  },
  loadingContainer: {
    height: 300,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyContainer: {
    height: 300,
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
  },
  emptyText: {
    fontSize: 16,
    color: "#888",
    fontStyle: "italic",
  },
});
