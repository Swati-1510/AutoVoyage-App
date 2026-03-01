import { Feather } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Trip, TripCard } from "../../components/ui/TripCard"; // Import our new component
import theme from "../../constants/theme";
import { useCustomAlert } from "../../context/AlertContext";
import { useAuth } from "../../context/AuthContext"; // Import auth context
import { getTrips, cancelTrip } from "../../services/firebaseService"; // Import backend function

const MyTripsScreen = () => {
  const [activeTab, setActiveTab] = useState("Upcoming");
  const [trips, setTrips] = useState<Trip[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth(); // Assume user object has uid/id
  const { showAlert } = useCustomAlert();

  const loadTrips = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    const userTrips = await getTrips(user.uid);
    setTrips(userTrips);
    setIsLoading(false);
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      loadTrips();
    }, [loadTrips]),
  );

  const handleCancelTrip = (tripId: string) => {
    showAlert(
      "Cancel Trip",
      "Are you sure you want to cancel this trip? The cost will be refunded to your wallet.",
      [
        { text: "Keep Trip", style: "cancel" },
        {
          text: "Yes, Cancel",
          style: "destructive",
          onPress: async () => {
            if (!user) return;
            setIsLoading(true);
            // hardcoding a mock refund of 3000 to simulate since dynamic nested trip cost isn't perfectly persisted
            const success = await cancelTrip(user.uid, tripId, 3000); 
            if (success) {
              await loadTrips();
              showAlert("Success", "Trip cancelled! ₹3,000 has been refunded to your wallet.");
            } else {
              setIsLoading(false);
              showAlert("Error", "Could not cancel trip at this time.");
            }
          },
        },
      ]
    );
  };

  const filteredTrips = trips.filter((trip) =>
    activeTab === "Upcoming"
      ? trip.category === "Upcoming"
      : trip.category === "Past",
  );

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Trips</Text>
        <TouchableOpacity style={styles.profileIcon}>
          <Feather name="user" size={24} color={theme.colors.textDark} />
        </TouchableOpacity>
      </View>

      {/* Tab Toggler */}
      <View style={styles.tabContainerWrapper}>
        <View style={styles.tabContainer}>
          <TouchableOpacity
            onPress={() => setActiveTab("Upcoming")}
            style={[styles.tab, activeTab === "Upcoming" && styles.activeTab]}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === "Upcoming" && styles.activeTabText,
              ]}
            >
              UPCOMING
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setActiveTab("Past")}
            style={[styles.tab, activeTab === "Past" && styles.activeTab]}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === "Past" && styles.activeTabText,
              ]}
            >
              PAST
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Trip List */}
      {isLoading ? (
        <View
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <ActivityIndicator size="large" color={theme.colors.primaryGold} />
        </View>
      ) : filteredTrips.length === 0 ? (
        <View
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <Text style={{ color: theme.colors.textGray, fontSize: 16 }}>
            No {activeTab.toLowerCase()} trips found.
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredTrips}
          renderItem={({ item }) => <TripCard item={item} onCancel={() => handleCancelTrip(item.id)} />}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingTop: 16,
            paddingBottom: 120,
          }}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 8,
  },
  headerTitle: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 32,
    color: theme.colors.textDark,
  },
  profileIcon: { padding: 6, backgroundColor: "white", borderRadius: 16 },
  tabContainerWrapper: { paddingHorizontal: 20, paddingBottom: 10 },
  tabContainer: {
    flexDirection: "row",
    backgroundColor: "white",
    borderRadius: 40,
    padding: 4,
  },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 20, alignItems: "center" },
  activeTab: { backgroundColor: theme.colors.textDark },
  tabText: { fontWeight: "bold", color: theme.colors.textDark, fontSize: 14 },
  activeTabText: { color: theme.colors.primaryGold },
  fab: {
    position: "absolute",
    bottom: 120,
    right: 20,
    backgroundColor: theme.colors.primaryGold,
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
  },
});

export default MyTripsScreen;
