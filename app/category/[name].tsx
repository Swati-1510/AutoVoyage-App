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
      <TouchableOpacity
        key={item.id}
        activeOpacity={0.9}
        onPress={() => router.push(`/trip/${item.id}`)}
        style={[styles.cardContainer, { height }]}
      >
        <ImageBackground
          source={{ uri: getOptimizedUrl(item.image, item.title) }}
          style={styles.cardImage}
          imageStyle={{ borderRadius: 20 }}
        >
          <LinearGradient
            colors={["transparent", "rgba(0,0,0,0.2)", "rgba(0,0,0,0.85)"]}
            style={styles.cardGradient}
          >
            <View style={styles.cardContent}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              {(item.details?.price || item.details?.cost) && (
                <Text style={styles.cardPrice}>
                  FROM {item.details.price || item.details.cost}
                </Text>
              )}
            </View>
          </LinearGradient>
        </ImageBackground>
      </TouchableOpacity>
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
        <View style={styles.heroTextContainer}>
          <Text style={styles.heroTitle}>Explore</Text>
          <Text style={styles.heroCategory}>{categoryName}</Text>
          <Text style={styles.heroSubtitle}>
            A curated selection of our finest {categoryName.toLowerCase()}{" "}
            experiences, designed for the discerning traveler.
          </Text>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#C5A24D" />
          </View>
        ) : destinations.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Feather name="compass" size={48} color="#888" />
            <Text style={styles.emptyText}>No destinations found.</Text>
          </View>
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
            backgroundColor: "rgba(255, 255, 255, 0.95)",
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
    backgroundColor: "#FDFDFD", // Clean white theme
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
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.05)",
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.05)",
    justifyContent: "center",
    alignItems: "center",
  },
  headerCompactTitle: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 18,
    color: "#1A1A1A",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  searchButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.05)",
    justifyContent: "center",
    alignItems: "center",
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 60,
  },
  heroTextContainer: {
    marginBottom: 40,
    paddingHorizontal: 8,
  },
  heroTitle: {
    fontSize: 16,
    color: "#888",
    textTransform: "uppercase",
    letterSpacing: 3,
    marginBottom: 8,
    fontWeight: "600",
  },
  heroCategory: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 48,
    color: "#1A1A1A",
    lineHeight: 52,
    marginBottom: 16,
  },
  heroSubtitle: {
    fontSize: 15,
    color: "#666",
    lineHeight: 24,
    paddingRight: 40,
  },
  masonryGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  masonryColumn: {
    width: "48%", // Leaves gap between the two columns
  },
  cardContainer: {
    width: "100%",
    marginBottom: 16,
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: "#1E1E1E",
  },
  cardImage: {
    width: "100%",
    height: "100%",
    justifyContent: "flex-end",
  },
  cardGradient: {
    height: "60%",
    justifyContent: "flex-end",
    padding: 16,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  cardContent: {
    gap: 4,
  },
  cardTitle: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 20,
    color: "#FFF",
    textShadowColor: "rgba(0,0,0,0.5)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  cardPrice: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#C5A24D", // Primary Gold
    letterSpacing: 1,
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
  },
});
