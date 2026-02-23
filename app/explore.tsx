import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  ImageBackground,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import theme from "../constants/theme";
import { Destination, getAllDestinations } from "../services/firebaseService";
import { getOptimizedUrl } from "../utils/imageUtils";

const FILTER_CHIPS = [
  "All",
  "Beaches",
  "Mountains",
  "Cities",
  "Cultural",
  "Adventure",
];

export default function ExploreScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // State Management
  const [allDestinations, setAllDestinations] = useState<Destination[]>([]);
  const [filteredDestinations, setFilteredDestinations] = useState<
    Destination[]
  >([]);
  const [searchText, setSearchText] = useState("");
  const [activeChip, setActiveChip] = useState("All");
  const [loading, setLoading] = useState(true);

  // 1. Initial Load: Fetch all destinations
  useEffect(() => {
    const fetchDestinations = async () => {
      try {
        setLoading(true);
        const data = await getAllDestinations();
        setAllDestinations(data);
        setFilteredDestinations(data);
      } catch (error) {
        console.error("Error fetching destinations:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDestinations();
  }, []);

  // 2. Search Filter: Update filtered list when searchText changing
  useEffect(() => {
    if (!searchText.trim()) {
      setFilteredDestinations(allDestinations);
      return;
    }

    const lowerSearch = searchText.toLowerCase();
    const filtered = allDestinations.filter((dest) =>
      dest.title.toLowerCase().includes(lowerSearch),
    );

    setFilteredDestinations(filtered);
  }, [searchText, allDestinations]);

  // Render individual grid item
  const renderDestination = ({ item }: { item: Destination }) => (
    <TouchableOpacity
      style={styles.cardContainer}
      onPress={() => router.push(`/trip/${item.id}`)}
      activeOpacity={0.9}
    >
      <ImageBackground
        source={{ uri: getOptimizedUrl(item.image, item.title) }}
        style={styles.cardImage}
        imageStyle={{ borderRadius: 16 }}
      >
        <View style={styles.cardOverlay}>
          <Text style={styles.cardTitle}>{item.title}</Text>
        </View>
      </ImageBackground>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Explore All</Text>
      </View>

      {/* Search Input Bar */}
      <View style={styles.searchContainer}>
        <Feather
          name="search"
          size={20}
          color={theme.colors.textGray}
          style={styles.searchIcon}
        />
        <TextInput
          style={styles.searchInput}
          placeholder="Search destinations..."
          placeholderTextColor={theme.colors.textGray}
          value={searchText}
          onChangeText={setSearchText}
          autoCorrect={false}
          autoCapitalize="none"
        />
        {searchText.length > 0 && (
          <TouchableOpacity onPress={() => setSearchText("")}>
            <Feather name="x-circle" size={18} color={theme.colors.textGray} />
          </TouchableOpacity>
        )}
      </View>

      {/* Horizontal Filter Chips */}
      <View style={styles.chipsWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsContainer}
        >
          {FILTER_CHIPS.map((chip) => (
            <TouchableOpacity
              key={chip}
              style={[styles.chip, activeChip === chip && styles.chipActive]}
              onPress={() => setActiveChip(chip)}
            >
              <Text
                style={[
                  styles.chipText,
                  activeChip === chip && styles.chipTextActive,
                ]}
              >
                {chip}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Content Grid */}
      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={theme.colors.primaryGold} />
        </View>
      ) : filteredDestinations.length === 0 ? (
        <View style={styles.centerContainer}>
          <Feather name="map" size={48} color={theme.colors.textGray} />
          <Text style={styles.emptyText}>
            No destinations found for "{searchText}".
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredDestinations}
          keyExtractor={(item) => item.id}
          renderItem={renderDestination}
          numColumns={2}
          contentContainerStyle={styles.listContainer}
          columnWrapperStyle={styles.rowContainer}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

// ---------------- STYLES ----------------
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 10,
    paddingBottom: 10,
  },
  headerTitle: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 32,
    color: theme.colors.textDark,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    marginHorizontal: 24,
    marginVertical: 15,
    paddingHorizontal: 16,
    height: 55,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#EEF0F2",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: theme.colors.textDark,
    height: "100%",
  },
  chipsWrapper: {
    marginBottom: 20,
  },
  chipsContainer: {
    paddingHorizontal: 24,
    columnGap: 10,
  },
  chip: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#EEF0F2",
  },
  chipActive: {
    backgroundColor: theme.colors.primaryGold,
    borderColor: theme.colors.primaryGold,
  },
  chipText: {
    fontSize: 14,
    color: theme.colors.textDark,
    fontWeight: "600",
  },
  chipTextActive: {
    color: "#FFF",
    fontWeight: "bold",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    color: theme.colors.textGray,
    textAlign: "center",
    lineHeight: 24,
  },
  listContainer: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  rowContainer: {
    justifyContent: "space-between",
    marginBottom: 20,
  },
  cardContainer: {
    width: "47%",
    aspectRatio: 0.8,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
    backgroundColor: "white",
  },
  cardImage: {
    width: "100%",
    height: "100%",
    justifyContent: "flex-end",
  },
  cardOverlay: {
    padding: 12,
    backgroundColor: "rgba(0,0,0,0.4)",
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  },
  cardTitle: {
    color: "white",
    fontSize: 14,
    fontFamily: "PlayfairDisplay_700Bold",
    textShadowColor: "rgba(0,0,0,0.5)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
});
