import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import theme from "../../constants/theme";
import { upcomingTrips, pastTrips } from "../../constants/mockData";
import { TripCard } from "../../components/ui/TripCard"; // Import our new component

const MyTripsScreen = () => {
  const [activeTab, setActiveTab] = useState("Upcoming");

  return (
    <SafeAreaView style={styles.container}>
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
      <FlatList
        data={activeTab === "Upcoming" ? upcomingTrips : pastTrips}
        renderItem={({ item }) => <TripCard item={item} />}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 16,
          paddingBottom: 120,
        }}
        showsVerticalScrollIndicator={false}
      />

      {/* Floating Action Button */}
      <TouchableOpacity style={styles.fab}>
        <Feather name="plus" size={20} color={theme.colors.textDark} />
      </TouchableOpacity>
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
