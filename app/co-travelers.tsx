import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useCustomAlert } from "../context/AlertContext";
import { useAuth } from "../context/AuthContext";
import {
  deleteCoTraveler,
  getCoTravelers,
  saveCoTraveler,
} from "../services/firebaseService";
import { FocusInput } from "../components/ui/FocusInput";

/** Auto-formats input as DD/MM/YYYY by inserting slashes after digit groups */
const formatDate = (text: string): string => {
  const digits = text.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
};


// Theme constants based on user requirements
const theme = {
  colors: {
    background: "#FDFCF9",
    primaryGold: "#C5A24D",
    secondaryGreen: "#365314",
    textDark: "#4A2C2A",
    surface: "#FFFFFF",
    border: "#E8E6E1",
    textLight: "#8C7E7D",
  },
  fonts: {
    title: "PlayfairDisplay_700Bold",
  },
};

// Data Structure
type Companion = {
  id: string;
  relationship: string;
  legalName: string;
  dob: string;
  gender: string;
  passportId: string;
  passportExpiry: string;
};

export default function CoTravelersScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { showAlert } = useCustomAlert();

  const [companions, setCompanions] = useState<Companion[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isModalVisible, setModalVisible] = useState(false);

  // Form State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [legalName, setLegalName] = useState("");
  const [passportId, setPassportId] = useState("");
  const [passportExpiry, setPassportExpiry] = useState("");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState("Male");
  const [relationship, setRelationship] = useState("Spouse");

  const genderOptions = ["Male", "Female", "Other"];
  const relationshipOptions = ["Spouse", "Child", "Friend", "Other"];

  useEffect(() => {
    fetchCompanions();
  }, [user]);

  const fetchCompanions = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await getCoTravelers(user.uid);
      setCompanions(data as Companion[]);
    } catch (error) {
      console.error("Failed to load companions", error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (companion?: Companion) => {
    if (companion) {
      setEditingId(companion.id);
      setLegalName(companion.legalName);
      setPassportId(companion.passportId || "");
      setPassportExpiry(companion.passportExpiry || "");
      setDob(companion.dob || "");
      setGender(companion.gender || "Male");
      setRelationship(companion.relationship || "Spouse");
    } else {
      setEditingId(null);
      setLegalName("");
      setPassportId("");
      setPassportExpiry("");
      setDob("");
      setGender("Male");
      setRelationship("Spouse");
    }
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!legalName.trim() || !user) {
      // Basic validation
      return;
    }

    const newCompanion: Companion = {
      id: editingId || Date.now().toString(),
      legalName,
      passportId,
      passportExpiry,
      dob,
      gender,
      relationship,
    };

    setSaving(true);
    try {
      await saveCoTraveler(user.uid, newCompanion);
      if (editingId) {
        setCompanions((prev) =>
          prev.map((c) => (c.id === editingId ? newCompanion : c)),
        );
      } else {
        setCompanions((prev) => [...prev, newCompanion]);
      }
      setModalVisible(false);
    } catch (error) {
      showAlert("Error", "Could not save traveler.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    if (!editingId || !user) return;
    showAlert("Delete", "Are you sure you want to remove this traveler?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          setSaving(true);
          try {
            await deleteCoTraveler(user.uid, editingId);
            setCompanions((prev) => prev.filter((c) => c.id !== editingId));
            setModalVisible(false);
          } catch (error) {
            showAlert("Error", "Could not delete traveler.");
          } finally {
            setSaving(false);
          }
        },
      },
    ]);
  };

  const renderCompanion = ({ item }: { item: Companion }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => handleOpenModal(item)}
      activeOpacity={0.8}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>{item.legalName}</Text>
        <Feather
          name="chevron-right"
          size={20}
          color={theme.colors.primaryGold}
        />
      </View>
      <View style={styles.cardBody}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{item.relationship}</Text>
        </View>
        <Text style={styles.cardDetail} numberOfLines={1}>
          Passport: •••• {item.passportId ? item.passportId.slice(-4) : "N/A"}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Feather name="arrow-left" size={24} color={theme.colors.textDark} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Travel Companions</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* List */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primaryGold} />
        </View>
      ) : (
        <FlatList
          data={companions}
          keyExtractor={(item) => item.id}
          renderItem={renderCompanion}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <MaterialCommunityIcons
                name="account-group-outline"
                size={64}
                color={theme.colors.border}
              />
              <Text style={styles.emptyTitle}>No Companions Yet</Text>
              <Text style={styles.emptySubtitle}>
                Add your fellow travelers to easily book flights and stays for
                everyone.
              </Text>
            </View>
          }
        />
      )}

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => handleOpenModal()}
        activeOpacity={0.9}
      >
        <Feather name="plus" size={28} color="#FFFFFF" />
      </TouchableOpacity>

      {/* Add/Edit Modal */}
      <Modal
        visible={isModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView style={styles.modalOverlay} behavior="padding">
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingId ? "Edit Traveler" : "Add Traveler"}
              </Text>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                style={styles.closeButton}
              >
                <Feather name="x" size={24} color={theme.colors.textDark} />
              </TouchableOpacity>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.formContainer}
            >
              <Text style={styles.inputLabel}>Legal Full Name</Text>
              <FocusInput
                placeholder="As it appears on passport"
                value={legalName}
                onChangeText={setLegalName}
                returnKeyType="next"
              />

              <View style={styles.row}>
                <View style={[styles.inputGroup, { marginRight: 10 }]}>
                  <Text style={styles.inputLabel}>Passport Number</Text>
                  <FocusInput
                    placeholder="Document No."
                    value={passportId}
                    onChangeText={setPassportId}
                    autoCapitalize="characters"
                    returnKeyType="next"
                  />
                </View>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Expiry Date</Text>
                  <FocusInput
                    placeholder="DD/MM/YYYY"
                    value={passportExpiry}
                    onChangeText={(t) => setPassportExpiry(formatDate(t))}
                    keyboardType="numeric"
                    returnKeyType="next"
                  />
                </View>
              </View>

              <Text style={styles.inputLabel}>Date of Birth</Text>
              <FocusInput
                placeholder="DD/MM/YYYY"
                value={dob}
                onChangeText={(t) => setDob(formatDate(t))}
                keyboardType="numeric"
                returnKeyType="done"
              />

              <Text style={styles.sectionTitle}>Gender</Text>
              <View style={styles.optionsRow}>
                {genderOptions.map((option) => (
                  <TouchableOpacity
                    key={option}
                    style={[
                      styles.optionButton,
                      gender === option && styles.optionButtonActive,
                    ]}
                    onPress={() => setGender(option)}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        gender === option && styles.optionTextActive,
                      ]}
                    >
                      {option}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.sectionTitle}>Relationship</Text>
              <View style={styles.optionsGrid}>
                {relationshipOptions.map((option) => (
                  <TouchableOpacity
                    key={option}
                    style={[
                      styles.gridOptionButton,
                      relationship === option && styles.optionButtonActive,
                    ]}
                    onPress={() => setRelationship(option)}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        relationship === option && styles.optionTextActive,
                      ]}
                    >
                      {option}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Bottom padding for scroll */}
              <View style={{ height: 40 }} />
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleSave}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.saveButtonText}>Save Traveler</Text>
                )}
              </TouchableOpacity>
              {editingId && (
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={handleDelete}
                  disabled={saving}
                >
                  <Text style={styles.deleteButtonText}>Delete Traveler</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: theme.colors.background,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  backButton: {
    padding: 8,
    marginLeft: -8,
  },
  headerTitle: {
    fontFamily: theme.fonts.title,
    fontSize: 22,
    color: theme.colors.textDark,
  },
  listContainer: {
    padding: 20,
    paddingBottom: 100, // Space for FAB
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: theme.colors.textDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  cardTitle: {
    fontFamily: theme.fonts.title,
    fontSize: 18,
    color: theme.colors.textDark,
  },
  cardBody: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  badge: {
    backgroundColor: "rgba(54, 83, 20, 0.08)", // Light secondary green
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  badgeText: {
    color: theme.colors.secondaryGreen,
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  cardDetail: {
    color: theme.colors.textLight,
    fontSize: 14,
  },
  fab: {
    position: "absolute",
    bottom: 30,
    right: 30,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: theme.colors.primaryGold,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: theme.colors.primaryGold,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
  },
  emptyTitle: {
    fontFamily: theme.fonts.title,
    fontSize: 20,
    color: theme.colors.textDark,
    marginTop: 20,
    marginBottom: 8,
  },
  emptySubtitle: {
    color: theme.colors.textLight,
    fontSize: 15,
    textAlign: "center",
    lineHeight: 22,
    paddingHorizontal: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(74, 44, 42, 0.4)", // Dark brown semi-transparent
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: theme.colors.background,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    height: "85%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -5 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 30,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  modalTitle: {
    fontFamily: theme.fonts.title,
    fontSize: 24,
    color: theme.colors.textDark,
  },
  closeButton: {
    padding: 8,
    marginRight: -8,
    backgroundColor: "#F5F3ED",
    borderRadius: 20,
  },
  formContainer: {
    padding: 24,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: theme.colors.textDark,
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 54,
    fontSize: 16,
    color: theme.colors.textDark,
    marginBottom: 20,
  },
  row: {
    flexDirection: "row",
  },
  inputGroup: {
    flex: 1,
  },
  sectionTitle: {
    fontFamily: theme.fonts.title,
    fontSize: 18,
    color: theme.colors.textDark,
    marginTop: 10,
    marginBottom: 16,
  },
  optionsRow: {
    flexDirection: "row",
    marginBottom: 24,
  },
  optionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -5,
  },
  optionButton: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingVertical: 12,
    alignItems: "center",
    marginHorizontal: 4,
    borderRadius: 25,
  },
  gridOptionButton: {
    width: "45%",
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingVertical: 12,
    alignItems: "center",
    margin: 5,
    borderRadius: 25,
    flexGrow: 1,
  },
  optionButtonActive: {
    backgroundColor: theme.colors.primaryGold,
    borderColor: theme.colors.primaryGold,
  },
  optionText: {
    color: theme.colors.textDark,
    fontWeight: "600",
    fontSize: 14,
  },
  optionTextActive: {
    color: "#FFFFFF",
  },
  modalFooter: {
    padding: 24,
    paddingBottom: Platform.OS === "ios" ? 40 : 24,
    backgroundColor: theme.colors.surface,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  saveButton: {
    backgroundColor: theme.colors.secondaryGreen,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: theme.colors.secondaryGreen,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
    letterSpacing: 0.5,
  },
  deleteButton: {
    marginTop: 16,
    height: 56,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "#FF3B30",
    justifyContent: "center",
    alignItems: "center",
  },
  deleteButtonText: {
    color: "#FF3B30",
    fontSize: 16,
    fontWeight: "bold",
  },
});
