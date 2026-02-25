import { Feather } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import theme from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";

import { doc, updateDoc } from "firebase/firestore";
import { db } from "../../firebase/config";
import { getTrips } from "../../services/firebaseService";

export default function ProfileScreen() {
  const { user, userProfile, logout, refreshProfile } = useAuth();
  const router = useRouter();

  const [seatPref, setSeatPref] = useState(
    userProfile?.preferences?.seat || "Window",
  );
  const [mealPref, setMealPref] = useState(
    userProfile?.preferences?.meal || "Veg",
  );

  const [stats, setStats] = useState([
    { label: "TRIPS", value: 0 },
    { label: "DESTINATIONS", value: 0 },
    { label: "POINTS", value: 0 },
  ]);

  React.useEffect(() => {
    if (userProfile) {
      setSeatPref(userProfile.preferences?.seat || "Window");
      setMealPref(userProfile.preferences?.meal || "Veg");
    }
  }, [userProfile]);

  useFocusEffect(
    useCallback(() => {
      const fetchStats = async () => {
        if (!user) return;
        try {
          const trips = await getTrips(user.uid);
          const numTrips = trips.length;
          const uniqueDestinations = new Set(trips.map((t: any) => t.to)).size;
          const points = numTrips * 250;

          setStats([
            { label: "TRIPS", value: numTrips },
            { label: "COUNTRIES", value: uniqueDestinations },
            { label: "POINTS", value: points },
          ]);
        } catch (e) {
          console.error("Error fetching stats", e);
        }
      };
      fetchStats();
    }, [user]),
  );

  const togglePreference = async (type: "seat" | "meal") => {
    if (!user) return;
    try {
      if (type === "seat") {
        const newSeat = seatPref === "Window" ? "Aisle" : "Window";
        setSeatPref(newSeat);
        await updateDoc(doc(db, "users", user.uid), {
          "preferences.seat": newSeat,
        });
      } else {
        const newMeal = mealPref === "Veg" ? "Non-Veg" : "Veg";
        setMealPref(newMeal);
        await updateDoc(doc(db, "users", user.uid), {
          "preferences.meal": newMeal,
        });
      }
      refreshProfile();
    } catch (e) {
      console.error(e);
    }
  };

  const memberName =
    userProfile?.profile?.legalName || user?.displayName || "Traveler";
  const avatarUrl =
    userProfile?.profilePic ||
    "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=2960&auto=format&fit=crop";
  const memberId = user
    ? `GOLD MEMBER - ID: ${user.uid.substring(0, 6).toUpperCase()}`
    : "GUEST";

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>My Profile</Text>
        </View>
        <View style={styles.profileContainer}>
          <Image source={{ uri: avatarUrl }} style={styles.avatar} />
          <Text style={styles.name}>{memberName}</Text>
          <Text style={styles.memberId}>{memberId}</Text>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => router.push("/SmartProfileScreen")}
          >
            <Text style={styles.editButtonText}>EDIT PROFILE</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.statsContainer}>
          {stats.map((stat, index) => (
            <View key={index} style={styles.statBox}>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Travel Preferences</Text>
          <View style={styles.prefContainer}>
            <TouchableOpacity
              onPress={() => togglePreference("seat")}
              style={styles.prefBox}
            >
              <Feather name="sidebar" size={20} color={theme.colors.textDark} />
              <Text style={styles.prefText}>{seatPref} Seat</Text>
              <View style={styles.prefDot} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => togglePreference("meal")}
              style={styles.prefBox}
            >
              <Feather name="target" size={20} color={theme.colors.textDark} />
              <Text style={styles.prefText}>{mealPref} Meal</Text>
              <View style={styles.prefDot} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push("/document-vault" as any)}
          >
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <View style={[styles.iconBox, { backgroundColor: "#E6F4EA" }]}>
                <Feather name="file-text" size={20} color="#365314" />
              </View>
              <Text style={styles.menuItemText}>Document Vault</Text>
            </View>
            <Feather name="chevron-right" size={20} color="gray" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push("/co-travelers")}
          >
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <View style={[styles.iconBox, { backgroundColor: "#FFF9E6" }]}>
                <Feather name="users" size={20} color="#C5A24D" />
              </View>
              <Text style={styles.menuItemText}>Travel Companions</Text>
            </View>
            <Feather name="chevron-right" size={20} color="gray" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push("/favorites")}
          >
            <Text style={styles.menuItemText}>My Travel Journal</Text>
            <Feather
              name="chevron-right"
              size={20}
              color={theme.colors.textGray}
            />
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItem}>
            <Text style={styles.menuItemText}>Settings</Text>
            <Feather
              name="chevron-right"
              size={20}
              color={theme.colors.textGray}
            />
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItem}>
            <Text style={styles.menuItemText}>Support</Text>
            <Feather
              name="chevron-right"
              size={20}
              color={theme.colors.textGray}
            />
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.logoutButton} onPress={logout}>
          <Text style={styles.logoutButtonText}>LOG OUT</Text>
        </TouchableOpacity>

        <View style={{ height: 80 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  header: { padding: 16, paddingTop: 24, paddingBottom: 8 },
  headerTitle: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 28,
    color: theme.colors.textDark,
  },

  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 15,
  },

  profileContainer: { alignItems: "center", padding: 16, paddingBottom: 24 },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 15,
    borderWidth: 3,
    borderColor: theme.colors.primaryGold,
  },
  name: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 24,
    color: theme.colors.textDark,
  },
  memberId: {
    color: theme.colors.primaryGold,
    fontSize: 13,
    fontWeight: "700",
    marginVertical: 8,
    letterSpacing: 1,
  },
  editButton: {
    backgroundColor: theme.colors.textDark,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 25,
    marginTop: 10,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
  },
  editButtonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 13,
    letterSpacing: 0.5,
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: "white",
    borderRadius: 20,
    padding: 16,
    marginHorizontal: 16,
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
  },
  statBox: { alignItems: "center" },
  statValue: { fontSize: 20, fontWeight: "bold", color: theme.colors.textDark },
  statLabel: { color: theme.colors.textGray, fontSize: 12, marginTop: 4 },
  section: { margin: 16 },
  sectionTitle: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 22,
    color: theme.colors.textDark,
    marginBottom: 16,
  },
  prefContainer: { flexDirection: "row", justifyContent: "space-between" },
  prefBox: {
    backgroundColor: "white",
    width: "48%",
    padding: 16,
    borderRadius: 15,
    alignItems: "center",
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 1 },
  },
  prefText: { fontWeight: "600", color: theme.colors.textDark, marginTop: 10 },
  prefDot: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.colors.primaryGold,
  },
  menuItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "white",
    padding: 16,
    borderRadius: 15,
    marginBottom: 10,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 1 },
  },
  menuItemText: { fontWeight: "600", color: theme.colors.textDark },
  logoutButton: { alignItems: "center", padding: 16 },
  logoutButtonText: { color: "red", fontWeight: "bold" },
});
