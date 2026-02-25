import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import theme from "../../constants/theme";

export default function QRScreen() {
  const { id, flightNo } = useLocalSearchParams();
  const router = useRouter();

  // We use a generic API to generate a placeholder QR if real one isn't available
  const qrData = `BOOKING-${id}-${flightNo || "UNKNOWN"}`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${qrData}`;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.closeButton}
          onPress={() => router.back()}
        >
          <Feather name="x" size={24} color={theme.colors.textDark} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Boarding Pass</Text>
        <View style={{ width: 44 }} />
      </View>

      <View style={styles.content}>
        <View style={styles.card}>
          <Text style={styles.flightNoLabel}>FLIGHT NUMBER</Text>
          <Text style={styles.flightNo}>{flightNo || "TBD"}</Text>

          <View style={styles.qrContainer}>
            <Image source={{ uri: qrUrl }} style={styles.qrImage} />
          </View>

          <Text style={styles.instructions}>
            Please present this QR code at the boarding gate.
          </Text>
        </View>
      </View>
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
    paddingTop: 10,
    paddingBottom: 20,
  },
  closeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "white",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  headerTitle: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 24,
    color: theme.colors.textDark,
  },
  content: {
    flex: 1,
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    backgroundColor: "white",
    width: "100%",
    borderRadius: 24,
    padding: 30,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 5,
  },
  flightNoLabel: {
    fontSize: 12,
    color: theme.colors.textGray,
    fontWeight: "600",
    letterSpacing: 2,
    marginBottom: 8,
  },
  flightNo: {
    fontSize: 32,
    fontFamily: "PlayfairDisplay_700Bold",
    color: theme.colors.textDark,
    marginBottom: 40,
  },
  qrContainer: {
    padding: 20,
    backgroundColor: "white",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#EAEAEA",
    marginBottom: 30,
  },
  qrImage: {
    width: 250,
    height: 250,
  },
  instructions: {
    fontSize: 14,
    color: theme.colors.textGray,
    textAlign: "center",
    lineHeight: 22,
  },
});
