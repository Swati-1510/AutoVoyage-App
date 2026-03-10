import { Feather } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import theme from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import { db } from "../../firebase/config";

import { doc, updateDoc } from "firebase/firestore";
// @ts-ignore
import RazorpayCheckout from "react-native-razorpay";
import { useCustomAlert } from "../../context/AlertContext";
import { RAZORPAY_KEY_ID } from "../../env";
import { getTrips, updateWalletBalance } from "../../services/firebaseService";
import { createRazorpayOrder } from "../../services/razorpayService";
import { getRazorpayErrorMessage } from "../../utils/errorHandler";

export default function ProfileScreen() {
  const { user, userProfile, logout, refreshProfile } = useAuth();
  const router = useRouter();
  const { showAlert } = useCustomAlert();

  const [seatPref, setSeatPref] = useState(
    userProfile?.preferences?.seat || "Window",
  );
  const [mealPref, setMealPref] = useState(
    userProfile?.preferences?.meal || "Veg",
  );

  const [isTopUpModalVisible, setIsTopUpModalVisible] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState("");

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

  const handleTopUp = async () => {
    if (!user) return;
    const amountNum = parseInt(topUpAmount, 10);

    if (isNaN(amountNum) || amountNum <= 0) {
      showAlert("Invalid Amount", "Please enter a valid top up amount.");
      return;
    }

    try {
      // 1. Create Order ID securely
      const orderId = await createRazorpayOrder(amountNum);

      // 2. Open Native Razorpay Checkout
      const options = {
        description: "AutoVoyage Wallet Recharge",
        image: "https://cdn-icons-png.flaticon.com/512/3135/3135695.png",
        currency: "INR",
        key: RAZORPAY_KEY_ID,
        amount: amountNum * 100, // Amount is in currency subunits. 100 paise = 1 INR
        name: "AutoVoyage",
        order_id: orderId,
        prefill: {
          email: user.email || "user@example.com",
          contact: "9999999999",
          name:
            userProfile?.profile?.legalName || user?.displayName || "Traveler",
        },
        theme: { color: theme.colors.primaryGold },
      };

      RazorpayCheckout.open(options)
        .then(async (data: any) => {
          // 3. Payment Success - Add to Wallet
          const currentBalance = userProfile?.walletBalance || 0;
          await updateWalletBalance(user.uid, currentBalance + amountNum);
          await refreshProfile();
          setIsTopUpModalVisible(false);
          setTopUpAmount("");
          showAlert(
            "Payment Successful!",
            `₹${amountNum.toLocaleString()} added. Ref: ${data.razorpay_payment_id}`,
          );
        })
        .catch((error: any) => {
          // Payment Failed / Cancelled
          console.error("Razorpay Error Raw:", error);
          showAlert("Payment Failed", getRazorpayErrorMessage(error));
        });
    } catch (error) {
      console.error("Top up error:", error);
      showAlert("Error", "Failed to initialize payment gateway.");
    }
  };

  const memberName =
    userProfile?.profile?.legalName ||
    userProfile?.fullName ||
    user?.displayName ||
    "Traveler";
  const avatarUrl =
    userProfile?.profilePic ||
    "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=2960&auto=format&fit=crop";
  const memberId = user
    ? `GOLD MEMBER - ID: ${user.uid.substring(0, 6).toUpperCase()}`
    : "GUEST";

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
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

        {/* ---------------- WALLET SECTION ---------------- */}
        <View style={styles.walletContainer}>
          <View>
            <Text style={styles.walletLabel}>Available Balance</Text>
            <Text style={styles.walletBalance}>
              ₹{(userProfile?.walletBalance ?? 0).toLocaleString()}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.topUpButton}
            onPress={() => setIsTopUpModalVisible(true)}
          >
            <Feather name="plus" size={16} color="white" />
            <Text style={styles.topUpButtonText}>TOP UP</Text>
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

      {/* ---------------- TOP UP MODAL ---------------- */}
      <Modal
        visible={isTopUpModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setIsTopUpModalVisible(false)}
      >
        <KeyboardAvoidingView style={styles.modalOverlay} behavior="padding">
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Top Up Wallet</Text>
            <Text style={styles.modalSubtitle}>
              Enter the amount you wish to add to your AutoVoyage wallet.
            </Text>

            <View style={styles.inputContainer}>
              <Text style={styles.currencyPrefix}>₹</Text>
              <TextInput
                style={styles.amountInput}
                keyboardType="numeric"
                placeholder="0"
                placeholderTextColor="#A0A0A0"
                value={topUpAmount}
                onChangeText={setTopUpAmount}
                autoFocus
              />
            </View>

            <View style={styles.modalButtonsRow}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => {
                  setIsTopUpModalVisible(false);
                  setTopUpAmount("");
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.confirmTopUpButton}
                onPress={handleTopUp}
              >
                <Text style={styles.confirmTopUpText}>Add Funds</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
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
  walletContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: theme.colors.textDark,
    borderRadius: 20,
    padding: 20,
    marginHorizontal: 16,
    marginBottom: 20,
    elevation: 8,
    shadowColor: theme.colors.primaryGold,
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 4 },
  },
  walletLabel: {
    color: "#EAEAEA",
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  walletBalance: {
    color: theme.colors.primaryGold,
    fontSize: 28,
    fontWeight: "900",
    marginTop: 4,
  },
  topUpButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  topUpButtonText: {
    color: "white",
    fontWeight: "bold",
    marginLeft: 6,
    fontSize: 12,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: theme.colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    minHeight: 300,
  },
  modalTitle: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 22,
    color: theme.colors.textDark,
  },
  modalSubtitle: {
    color: theme.colors.textGray,
    fontSize: 14,
    marginTop: 8,
    marginBottom: 20,
    lineHeight: 20,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 2,
    borderBottomColor: theme.colors.primaryGold,
    paddingBottom: 8,
    marginBottom: 30,
  },
  currencyPrefix: {
    fontSize: 32,
    fontWeight: "bold",
    color: theme.colors.textDark,
    marginRight: 8,
  },
  amountInput: {
    flex: 1,
    fontSize: 32,
    fontWeight: "bold",
    color: theme.colors.textDark,
  },
  modalButtonsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  cancelButton: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E0E0E0",
    width: "48%",
  },
  cancelButtonText: {
    color: "#555",
    fontWeight: "bold",
    fontSize: 14,
  },
  confirmTopUpButton: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.primaryGold,
    width: "48%",
    shadowColor: theme.colors.primaryGold,
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  confirmTopUpText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 14,
  },
});
