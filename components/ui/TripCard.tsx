// In components/ui/TripCard.tsx

import {
  Feather,
  FontAwesome5,
  MaterialCommunityIcons,
} from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import theme from "../../constants/theme";

// Define the type for the trip item prop
export type Trip = {
  id: string;
  destinationId: string;
  month: string;
  day: string;
  from: string;
  to: string;
  startTime: string;
  duration: string;
  flightNo: string;
  status: string;
  buttonType: string;
  category?: string;
};

type TripCardProps = {
  item: Trip;
  onCancel?: () => void;
};

export const TripCard = ({ item, onCancel }: TripCardProps) => {
  const router = useRouter();

  const getStatusStyles = () => {
    switch (item.status) {
      case "CONFIRMED":
        return styles.statusConfirmed;
      case "PENDING":
        return styles.statusPending;
      case "CANCELLED":
        return styles.statusCancelled;
      default:
        return {};
    }
  };

  const renderButton = () => {
    switch (item.buttonType) {
      case "qr-dark":
        return (
          <TouchableOpacity
            style={[styles.buttonBase, styles.buttonDark]}
            onPress={() =>
              router.push(`/qr/${item.id}?flightNo=${item.flightNo}` as any)
            }
          >
            <Text
              style={[styles.buttonText, { color: theme.colors.primaryGold }]}
            >
              VIEW QR
            </Text>
            <MaterialCommunityIcons
              name="qrcode-scan"
              size={16}
              color={theme.colors.primaryGold}
              style={{ marginLeft: 8 }}
            />
          </TouchableOpacity>
        );
      case "qr-gold":
        return (
          <TouchableOpacity
            style={[styles.buttonBase, styles.buttonGold]}
            onPress={() =>
              router.push(`/qr/${item.id}?flightNo=${item.flightNo}` as any)
            }
          >
            <Text style={[styles.buttonText, { color: theme.colors.textDark }]}>
              VIEW QR
            </Text>
            <MaterialCommunityIcons
              name="qrcode-scan"
              size={16}
              color={theme.colors.textDark}
              style={{ marginLeft: 8 }}
            />
          </TouchableOpacity>
        );
      case "details":
        return (
          <TouchableOpacity
            style={[styles.buttonBase, styles.buttonDetails]}
            onPress={() =>
              router.push(`/trip/${item.destinationId || item.id}`)
            }
          >
            <Text style={[styles.buttonText, { color: theme.colors.textDark }]}>
              DETAILS
            </Text>
            <Feather
              name="arrow-right"
              size={16}
              color={theme.colors.textDark}
              style={{ marginLeft: 8 }}
            />
          </TouchableOpacity>
        );
    }
  };

  return (
    <View style={styles.cardContainer}>
      {/* Upper Section */}
      <View style={styles.upperSection}>
        <View style={styles.dateContainer}>
          <Text style={styles.monthText}>{item.month}</Text>
          <Text style={styles.dayText}>{item.day}</Text>
        </View>
        <View style={styles.detailsContainer}>
          <View style={styles.routeContainer}>
            <Text style={styles.routeCode}>{item.from}</Text>
            <FontAwesome5
              name="plane"
              size={16}
              color={theme.colors.primaryGold}
              style={styles.planeIcon}
            />
            <Text style={[styles.routeCode, { flexShrink: 1 }]} numberOfLines={1}>
              {item.to}
            </Text>
            {item.status !== "COMPLETED" && (
              <View style={[styles.statusPill, getStatusStyles()]}>
                <Text style={[styles.statusText, getStatusStyles()]}>
                  {item.status}
                </Text>
              </View>
            )}
          </View>
          <Text style={styles.timeText}>
            {item.startTime} • {item.duration}
          </Text>
        </View>
      </View>

      {/* Dashed Separator & Ticket Notches */}
      <View style={styles.separatorContainer}>
        <View style={styles.notchLeft} />
        <View style={styles.dashedLine} />
        <View style={styles.notchRight} />
      </View>

      {/* Lower Section */}
      <View style={styles.lowerSection}>
        <View>
          <Text style={styles.flightLabel}>FLIGHT NO</Text>
          <Text style={styles.flightNo}>{item.flightNo}</Text>
        </View>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          {item.category === "Upcoming" && item.status !== "CANCELLED" && onCancel && (
            <TouchableOpacity onPress={onCancel} style={{ padding: 8, marginRight: 8 }}>
              <Text style={{ color: "#E63946", fontWeight: "bold", fontSize: 13 }}>CANCEL</Text>
            </TouchableOpacity>
          )}
          {renderButton()}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: "white",
    borderRadius: 24,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 5,
  },
  upperSection: { flexDirection: "row", padding: 16, paddingBottom: 12 },
  dateContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginRight: 20,
  },
  monthText: {
    color: theme.colors.textGray,
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
  },
  dayText: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 30,
    color: theme.colors.textDark,
    lineHeight: 40,
  },
  detailsContainer: { flex: 1 },
  routeContainer: { flexDirection: "row", alignItems: "center" },
  routeCode: { fontSize: 18, fontWeight: "bold", color: theme.colors.textDark },
  planeIcon: { marginHorizontal: 10 },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    marginLeft: "auto",
  },
  statusText: { fontSize: 10, fontWeight: "bold" },
  statusConfirmed: { backgroundColor: "#D1FAE5", color: "#065F46" },
  statusPending: { backgroundColor: "#FEF3C7", color: "#92400E" },
  statusCancelled: { backgroundColor: "#FEE2E2", color: "#B91C1C" },
  timeText: { color: theme.colors.textGray, fontSize: 13, marginTop: 4 },
  separatorContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 5,
  },
  dashedLine: {
    flex: 1,
    height: 1,
    borderBottomWidth: 1,
    borderBottomColor: "#EAEAEA",
    borderStyle: "dashed",
  },
  notchLeft: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: theme.colors.background,
    position: "absolute",
    left: -10,
    top: -10,
  },
  notchRight: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: theme.colors.background,
    position: "absolute",
    right: -10,
    top: -10,
  },
  lowerSection: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    paddingTop: 12,
  },
  flightLabel: {
    color: theme.colors.textGray,
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
  },
  flightNo: {
    color: theme.colors.textDark,
    fontSize: 14,
    fontWeight: "600",
    marginTop: 4,
  },
  buttonBase: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  buttonText: { fontWeight: "bold", fontSize: 14 },
  buttonDark: { backgroundColor: theme.colors.textDark },
  buttonGold: { backgroundColor: theme.colors.primaryGold },
  buttonDetails: { backgroundColor: "transparent" },
});
