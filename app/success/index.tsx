import { Feather } from "@expo/vector-icons";
import * as Print from "expo-print";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as Sharing from "expo-sharing";
import React, { useState } from "react";
import {
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import theme from "../../constants/theme";

export default function SuccessScreen() {
  const router = useRouter();
  const { flightData, hotelData } = useLocalSearchParams();
  const [isGenerating, setIsGenerating] = useState(false);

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
  const bookingRef = `AV-2026-${airport}`;

  const handleDownloadTicket = async () => {
    if (isGenerating) return;
    setIsGenerating(true);
    try {
      const htmlContent = `
        <html>
          <body style="font-family: Arial, sans-serif; padding: 40px; color: #333;">
            <div style="max-width: 600px; margin: 0 auto; border: 1px solid #E8E0D0; border-radius: 20px; padding: 30px; background-color: #fff;">
              <h1 style="color: #C5A24D; letter-spacing: 2px; text-transform: uppercase;">AutoVoyage</h1>
              <h2 style="font-size: 28px; font-weight: bold; margin-bottom: 5px;">${isHotel ? "Hotel Voucher" : "Flight E-Ticket"}</h2>
              <p style="color: #A0A0A0; font-size: 14px; margin-top: 0; margin-bottom: 30px;">Booking Ref: ${bookingRef}</p>
              
              <div style="background-color: #F9F9F9; padding: 20px; border-radius: 12px; margin-bottom: 25px;">
                <p style="margin: 0 0 10px 0;"><strong>${isHotel ? "Property" : "Destination"}:</strong> ${isHotel ? propertyName : destination}</p>
                <p style="margin: 0 0 10px 0;"><strong>Date:</strong> ${dateStr}</p>
                <p style="margin: 0;"><strong>Duration/Guests:</strong> ${durationStr}</p>
              </div>

              <p style="font-size: 14px; line-height: 1.6;">Your ${isHotel ? "reservation is confirmed" : "flight is booked"}. Please present this document along with your ID at ${isHotel ? "check-in" : "the airport"}.</p>
              
              <div style="margin-top: 50px; text-align: center; border-top: 1px dashed #E8E0D0; padding-top: 20px;">
                <p style="color: #A0A0A0; font-size: 12px;">Thank you for choosing AutoVoyage.</p>
              </div>
            </div>
          </body>
        </html>
      `;
      const { uri } = await Print.printToFileAsync({ html: htmlContent });
      await Sharing.shareAsync(uri, { UTI: ".pdf", mimeType: "application/pdf" });
    } catch (error) {
      console.error("Error generating ticket:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.replace("/(tabs)/trips")}
          style={styles.closeButton}
        >
          <Feather name="x" size={24} color={theme.colors.textDark} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>CONFIRMATION</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.content}>
        {/* Animated Checkmark Circle */}
        <View style={styles.checkWrapper}>
          <LinearGradient
            colors={["rgba(197,162,77,0.2)", "rgba(197,162,77,0.05)"]}
            style={styles.checkOuterCircle}
          >
            <View style={styles.checkInnerCircle}>
              <Feather name="check" size={40} color={theme.colors.primaryGold} />
            </View>
          </LinearGradient>
        </View>

        <Text style={styles.titleText}>
          {isHotel ? "Your stay in" : "You're going"}
        </Text>
        <Text style={styles.titleText}>
          {isHotel ? "" : "to "}
          <Text style={styles.destinationText}>{destination}!</Text>
        </Text>

        <Text style={styles.subtitleText}>
          {isHotel ? "Reservation" : "Booking Ref"} {bookingRef} has been confirmed.
        </Text>

        {/* Info Card */}
        <View style={styles.card}>
          <Image
            source={{
              uri: isHotel
                ? "https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=3000&auto=format&fit=crop"
                : "https://images.unsplash.com/photo-1524661135-423995f22d0b?q=80&w=3000&auto=format&fit=crop",
            }}
            style={styles.mapImage}
          />
          <View style={styles.cardInfo}>
            <Text style={styles.cardTitle} numberOfLines={1}>
              {isHotel ? propertyName : `${destination}, ${airport}`}
            </Text>
            <View style={styles.cardMetaRow}>
              <Text style={styles.cardMetaText} numberOfLines={1}>{dateStr}</Text>
              <View style={styles.dot} />
              <Text style={[styles.cardMetaText, { flexShrink: 1 }]} numberOfLines={1}>{durationStr}</Text>
            </View>
          </View>
          <View style={styles.iconBox}>
            <Feather
              name={isHotel ? "home" : "navigation"}
              size={20}
              color="#C5A24D"
            />
          </View>
        </View>
      </View>

      {/* Footer Buttons */}
      <View style={styles.footer}>
        <TouchableOpacity 
          style={styles.downloadButton} 
          onPress={handleDownloadTicket} 
          disabled={isGenerating}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={["#D4A843", "#C5A24D", "#B8943E"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.downloadGradient}
          >
            <Feather
              name="download-cloud"
              size={18}
              color="#1A1209"
              style={{ marginRight: 8 }}
            />
            <Text style={styles.downloadButtonText}>
              {isGenerating ? "GENERATING..." : isHotel ? "DOWNLOAD VOUCHER" : "DOWNLOAD E-TICKET"}
            </Text>
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.secondaryButton}
          onPress={() => router.replace("/(tabs)/trips")}
        >
          <Text style={styles.secondaryButtonText}>RETURN TO TRIPS</Text>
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
    backgroundColor: "white",
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  headerTitle: {
    fontSize: 12,
    fontWeight: "bold",
    letterSpacing: 2,
    color: "#C5A24D", // Gold accent
  },
  content: {
    flex: 1,
    alignItems: "center",
    paddingTop: 30,
    paddingHorizontal: 24,
  },
  checkWrapper: {
    marginBottom: 40,
  },
  checkOuterCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: "center",
    justifyContent: "center",
  },
  checkInnerCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "white", // White inner circle for contrast
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 15,
    elevation: 10,
  },
  titleText: {
    fontSize: 38,
    color: theme.colors.textDark,
    fontFamily: "PlayfairDisplay_700Bold",
    textAlign: "center",
    lineHeight: 44,
  },
  destinationText: {
    color: theme.colors.secondaryGreen,
  },
  subtitleText: {
    color: "#8C7E7D",
    fontSize: 15,
    marginTop: 16,
    marginBottom: 40,
    textAlign: "center",
    letterSpacing: 0.5,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    borderRadius: 24,
    padding: 16,
    width: "100%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.05,
    shadowRadius: 15,
    elevation: 4,
  },
  mapImage: {
    width: 64,
    height: 64,
    borderRadius: 16,
    marginRight: 16,
  },
  cardInfo: {
    flex: 1,
    marginRight: 12, // Prevent overlap with icon
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: theme.colors.textDark,
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  cardMetaRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  cardMetaText: {
    fontSize: 13,
    color: "#8C7E7D",
    textTransform: "uppercase",
    fontWeight: "600",
    letterSpacing: 1,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#C5A24D",
    marginHorizontal: 10,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(197,162,77,0.15)",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 12,
  },
  footer: {
    padding: 24,
    paddingBottom: 40,
  },
  downloadButton: {
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 20,
    shadowColor: "#C5A24D",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  downloadGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 18,
  },
  downloadButtonText: {
    color: "#1A1209",
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
  secondaryButton: {
    paddingVertical: 16,
    backgroundColor: "transparent",
  },
  secondaryButtonText: {
    textAlign: "center",
    color: "#A0A0A0",
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 2,
  },
});
