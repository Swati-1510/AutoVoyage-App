import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import {
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import theme from "../constants/theme";

export default function SuccessScreen() {
  const router = useRouter();
  const { flightData, hotelData } = useLocalSearchParams();

  // Parse the flight or hotel data
  let flight: any = null;
  let hotel: any = null;
  try {
    if (typeof flightData === "string") {
      flight = JSON.parse(decodeURIComponent(flightData));
    }
    if (typeof hotelData === "string") {
      hotel = JSON.parse(decodeURIComponent(hotelData));
    }
  } catch (e) {
    console.error("Failed to parse booking data", e);
  }

  // Fallback data if page is accessed directly
  const isHotel = !!hotel;
  const destination = flight?.arrival || hotel?.address || "Dubai";
  const dateStr = flight?.date || hotel?.checkInDate || "OCT 24";
  const durationStr = flight?.duration
    ? flight.duration.toLowerCase()
    : hotel
      ? `${hotel.guests || 2} Guests`
      : "5 days";
  const airport = flight?.destination || hotel?.id?.substring(0, 3) || "DXB";
  const propertyName = hotel?.name || "Premium Stay";

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.replace("/(tabs)/chat")}
          style={styles.closeButton}
        >
          <Feather name="x" size={24} color={theme.colors.textDark} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>CONFIRMATION</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.content}>
        <View style={styles.checkWrapper}>
          <View style={styles.checkCircle}>
            <Feather name="check" size={40} color={theme.colors.primaryGold} />
          </View>
        </View>

        <Text style={styles.titleText}>
          {isHotel ? "Your stay in" : "You're going"}
        </Text>
        <Text style={styles.titleText}>
          {isHotel ? "" : "to "}
          <Text style={styles.destinationText}>{destination}!</Text>
        </Text>

        <Text style={styles.subtitleText}>
          {isHotel ? "Reservation" : "Itinerary"} #AV-2026-{airport} has been
          saved.
        </Text>

        <View style={styles.card}>
          <Image
            source={{
              uri: isHotel
                ? "https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=3000&auto=format&fit=crop"
                : "https://images.unsplash.com/photo-1524661135-423995f22d0b?q=80&w=3000&auto=format&fit=crop",
            }}
            style={styles.mapImage}
            blurRadius={2}
          />
          <View style={styles.cardInfo}>
            <Text style={styles.cardTitle} numberOfLines={1}>
              {isHotel ? propertyName : `${destination}, ${airport}`}
            </Text>
            <View style={styles.cardMetaRow}>
              <Text style={styles.cardMetaText}>{dateStr}</Text>
              <View style={styles.dot} />
              <Text style={styles.cardMetaText}>{durationStr}</Text>
            </View>
          </View>
          <View style={styles.cardDivider} />
          <Feather
            name={isHotel ? "home" : "grid"}
            size={28}
            color={theme.colors.secondaryGreen}
          />
        </View>
      </View>

      {/* Footer Buttons */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.downloadButton}>
          <Feather
            name="download"
            size={18}
            color={theme.colors.primaryGold}
            style={{ marginRight: 8 }}
          />
          <Text style={styles.downloadButtonText}>
            {isHotel ? "DOWNLOAD VOUCHER" : "DOWNLOAD TICKET"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.replace("/(tabs)/chat")}>
          <Text style={styles.viewItineraryText}>VIEW FULL ITINERARY</Text>
        </TouchableOpacity>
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
    padding: 20,
    marginTop: 10,
  },
  closeButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 12,
    fontWeight: "bold",
    letterSpacing: 2,
    color: "#A0A0A0",
  },
  content: {
    flex: 1,
    alignItems: "center",
    paddingTop: 40,
    paddingHorizontal: 24,
  },
  checkWrapper: {
    marginBottom: 30,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  checkCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "white",
    alignItems: "center",
    justifyContent: "center",
  },
  titleText: {
    fontSize: 36,
    color: theme.colors.textDark,
    fontFamily: "PlayfairDisplay_700Bold",
    textAlign: "center",
  },
  destinationText: {
    color: theme.colors.secondaryGreen,
  },
  subtitleText: {
    color: "#8C7E7D",
    fontSize: 14,
    marginTop: 20,
    marginBottom: 40,
    textAlign: "center",
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    borderRadius: 20,
    padding: 16,
    width: "100%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.05,
    shadowRadius: 15,
    elevation: 4,
  },
  mapImage: {
    width: 60,
    height: 60,
    borderRadius: 12,
    marginRight: 16,
  },
  cardInfo: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: theme.colors.textDark,
    marginBottom: 4,
  },
  cardMetaRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  cardMetaText: {
    fontSize: 12,
    color: "#8C7E7D",
    textTransform: "uppercase",
    fontWeight: "600",
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: theme.colors.primaryGold,
    marginHorizontal: 8,
  },
  cardDivider: {
    width: 1,
    height: 40,
    backgroundColor: "#F0F0F0",
    marginHorizontal: 16,
  },
  footer: {
    padding: 24,
    paddingBottom: 40,
  },
  downloadButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: theme.colors.primaryGold,
    borderRadius: 15,
    paddingVertical: 18,
    marginBottom: 20,
    backgroundColor: "white",
  },
  downloadButtonText: {
    color: theme.colors.primaryGold,
    fontSize: 14,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  viewItineraryText: {
    textAlign: "center",
    color: "#A0A0A0",
    fontSize: 12,
    fontWeight: "bold",
    letterSpacing: 2,
  },
});
