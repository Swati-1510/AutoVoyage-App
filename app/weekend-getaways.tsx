import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  ImageBackground,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getAllDestinations, Destination } from "../services/firebaseService";
import theme from "../constants/theme";
import { useRouter } from "expo-router";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

// This is the IMAGE_MAP from index.tsx for consistent image loading
const IMAGE_MAP: { [key: string]: string } = {
  // International
  Paris:
    "https://images.pexels.com/photos/1850619/pexels-photo-1850619.jpeg?auto=compress&cs=tinysrgb&w=600",
  Dubai:
    "https://images.pexels.com/photos/162031/dubai-tower-arab-khalifa-162031.jpeg?auto=compress&cs=tinysrgb&w=600",
  Tokyo:
    "https://images.pexels.com/photos/2506923/pexels-photo-2506923.jpeg?auto=compress&cs=tinysrgb&w=600",
  London:
    "https://images.pexels.com/photos/427679/pexels-photo-427679.jpeg?auto=compress&cs=tinysrgb&w=600",
  Maldives:
    "https://images.pexels.com/photos/3601425/pexels-photo-3601425.jpeg?auto=compress&cs=tinysrgb&w=600",
  "New York":
    "https://images.pexels.com/photos/2224861/pexels-photo-2224861.jpeg?auto=compress&cs=tinysrgb&w=600",
  Bali: "https://images.pexels.com/photos/2166553/pexels-photo-2166553.jpeg?auto=compress&cs=tinysrgb&w=600",
  Santorini:
    "https://images.pexels.com/photos/1010657/pexels-photo-1010657.jpeg?auto=compress&cs=tinysrgb&w=600",
  Singapore:
    "https://images.pexels.com/photos/777059/pexels-photo-777059.jpeg?auto=compress&cs=tinysrgb&w=600",
  Thailand:
    "https://images.pexels.com/photos/1682748/pexels-photo-1682748.jpeg?auto=compress&cs=tinysrgb&w=600",
  Vietnam:
    "https://images.pexels.com/photos/1682691/pexels-photo-1682691.jpeg?auto=compress&cs=tinysrgb&w=600",
  Turkey:
    "https://images.pexels.com/photos/2048865/pexels-photo-2048865.jpeg?auto=compress&cs=tinysrgb&w=600",
  "Sri Lanka":
    "https://images.pexels.com/photos/3408744/pexels-photo-3408744.jpeg?auto=compress&cs=tinysrgb&w=600",
  Switzerland:
    "https://images.pexels.com/photos/1287145/pexels-photo-1287145.jpeg?auto=compress&cs=tinysrgb&w=600",
  // India
  Goa: "https://images.pexels.com/photos/4429390/pexels-photo-4429390.jpeg?auto=compress&cs=tinysrgb&w=600",
  Lonavala:
    "https://images.pexels.com/photos/1365425/pexels-photo-1365425.jpeg?auto=compress&cs=tinysrgb&w=600",
  Coorg:
    "https://images.pexels.com/photos/147411/italy-mountains-dawn-daybreak-147411.jpeg?auto=compress&cs=tinysrgb&w=600",
  Jaipur:
    "https://images.pexels.com/photos/3581368/pexels-photo-3581368.jpeg?auto=compress&cs=tinysrgb&w=600",
  Udaipur:
    "https://images.pexels.com/photos/15893948/pexels-photo-15893948.jpeg?auto=compress&cs=tinysrgb&w=600",
  Rishikesh:
    "https://images.pexels.com/photos/15960216/pexels-photo-15960216.jpeg?auto=compress&cs=tinysrgb&w=600",
};
const DEFAULT_IMAGE =
  "https://images.pexels.com/photos/3278215/pexels-photo-3278215.jpeg?auto=compress&cs=tinysrgb&w=600";

const getOptimizedUrl = (url: string | undefined, title: string) => {
  if (
    url &&
    (url.includes("pexels.com") || url.includes("images.unsplash.com"))
  ) {
    return url;
  }
  const keys = Object.keys(IMAGE_MAP);
  for (const key of keys) {
    if (title.toLowerCase().includes(key.toLowerCase())) {
      return IMAGE_MAP[key];
    }
  }
  return DEFAULT_IMAGE;
};

const WeekendGetawaysScreen = () => {
  const [weekendDestinations, setWeekendDestinations] = useState<Destination[]>(
    [],
  );
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchData = async () => {
      const allDestinations = await getAllDestinations();
      const weekendData = allDestinations.filter(
        (item) => item.category === "weekend",
      );
      setWeekendDestinations(weekendData);
      setLoading(false);
    };
    fetchData();
  }, []);

  const renderWeekendDestination = ({ item }: { item: Destination }) => (
    <TouchableOpacity
      onPress={() => router.push(`/trip/${item.id}`)}
      style={styles.card}
    >
      <ImageBackground
        source={{ uri: getOptimizedUrl(item.image, item.title) }}
        style={styles.imageBackground}
        imageStyle={{ borderRadius: 10 }}
      >
        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.7)"]}
          style={styles.gradientOverlay}
        />
        <View style={styles.textContainer}>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.cost}>{item.details?.cost}</Text>
          <View style={styles.durationContainer}>
            {item.details?.travelTime && (
              <>
                <MaterialCommunityIcons
                  name="airplane"
                  size={12}
                  color="white"
                />
                <Text style={styles.durationText}>
                  {" "}
                  {item.details?.travelTime}
                </Text>
              </>
            )}
          </View>
        </View>
      </ImageBackground>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primaryGold} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.headerTitle}>All Weekend Getaways</Text>
      <FlatList
        data={weekendDestinations}
        renderItem={renderWeekendDestination}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.listContentContainer}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    paddingHorizontal: 10,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: theme.colors.background,
  },
  headerTitle: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 24,
    color: theme.colors.textDark,
    paddingVertical: 15,
    paddingHorizontal: 10,
  },
  listContentContainer: {
    paddingBottom: 20,
  },
  columnWrapper: {
    justifyContent: "space-between",
    marginBottom: 10,
  },
  card: {
    width: "48%", // Roughly half with some spacing
    aspectRatio: 1, // Make cards square
    borderRadius: 10,
    overflow: "hidden",
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  imageBackground: {
    flex: 1,
    justifyContent: "flex-end", // Align text to bottom
  },
  gradientOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  textContainer: {
    padding: 10,
  },
  title: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 16,
    color: "white",
    marginBottom: 2,
  },
  cost: {
    fontSize: 12,
    color: "white",
    fontWeight: "600",
  },
  durationContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 5,
  },
  durationText: {
    fontSize: 10,
    color: "white",
    fontWeight: "400",
    marginLeft: 3,
  },
});

export default WeekendGetawaysScreen;
