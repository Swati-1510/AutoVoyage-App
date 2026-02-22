import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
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

const mockUser = {
  name: "Alex Voyager",
  memberId: "GOLD MEMBER - ID: 293842",
  avatar:
    "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=2960&auto=format&fit=crop",
  stats: [
    { label: "TRIPS", value: 24 },
    { label: "COUNTRIES", value: 12 },
    { label: "POINTS", value: 850 },
  ],
};

export default function ProfileScreen() {
  const { logout } = useAuth();
  const router = useRouter();
  const [seatPref, setSeatPref] = useState("Window");
  const [mealPref, setMealPref] = useState("Veg");
  const { userProfile } = useAuth();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>My Profile</Text>
        </View>
        <View style={styles.profileContainer}>
          <Image source={{ uri: mockUser.avatar }} style={styles.avatar} />
          <Text style={styles.name}>{mockUser.name}</Text>
          <Text style={styles.memberId}>{mockUser.memberId}</Text>
          <TouchableOpacity style={styles.editButton}>
            <Text style={styles.editButtonText}>EDIT PROFILE</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.statsContainer}>
          {mockUser.stats.map((stat, index) => (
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
              onPress={() =>
                setSeatPref(seatPref === "Window" ? "Aisle" : "Window")
              }
              style={styles.prefBox}
            >
              <Feather name="sidebar" size={20} color={theme.colors.textDark} />
              <Text style={styles.prefText}>{seatPref} Seat</Text>
              <View style={styles.prefDot} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() =>
                setMealPref(mealPref === "Veg" ? "Non-Veg" : "Veg")
              }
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
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  header: { padding: 16 },
  headerTitle: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 18,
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

  profileContainer: { alignItems: "center", padding: 16 },
  avatar: { width: 80, height: 80, borderRadius: 40, marginBottom: 15 },
  name: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 18,
    color: theme.colors.textDark,
  },
  memberId: { color: theme.colors.textGray, fontSize: 12, marginVertical: 5 },
  editButton: {
    backgroundColor: theme.colors.textDark,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 10,
  },
  editButtonText: { color: "white", fontWeight: "bold" },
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
    fontSize: 18,
    color: theme.colors.textDark,
    marginBottom: 10,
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
