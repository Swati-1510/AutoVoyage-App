import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import {
  ImageBackground,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import theme from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import { getOptimizedUrl } from "../../utils/imageUtils";

// Assuming a common interface for destination items
interface Destination {
  id: string;
  image: string;
  title: string;
  price?: string; // For trendingDestinations
  cost?: string; // For weekendGetaways
  flight?: string;
  nights?: string;
}

interface DestinationCardProps {
  item: Destination;
  onPressCard?: (id: string) => void;
  showLikeButton?: boolean;
  layout?: "horizontal" | "vertical";
}

export const DestinationCard = ({
  item,
  onPressCard,
  showLikeButton = true,
  layout = "horizontal",
}: DestinationCardProps) => {
  const router = useRouter();
  const { user, wishlist, addToWishlist, removeFromWishlist } = useAuth();
  const isLiked = wishlist.includes(item.id);

  const handleLikeToggle = () => {
    if (!user) {
      alert("Please log in to add items to your wishlist.");
      return;
    }
    if (isLiked) {
      removeFromWishlist(item.id);
    } else {
      addToWishlist(item.id);
    }
  };

  const priceDisplay = item.price
    ? `STARTING AT ₹${item.price}`
    : item.cost
      ? `AVG COST ₹${item.cost}`
      : "";

  return (
    <TouchableOpacity
      onPress={() =>
        onPressCard ? onPressCard(item.id) : router.push(`/trip/${item.id}`)
      }
      style={[
        styles.cardContainer,
        layout === "vertical" && styles.cardVertical,
      ]}
    >
      <ImageBackground
        source={{ uri: getOptimizedUrl(item.image, item.title) }}
        style={[
          styles.imageBackground,
          layout === "vertical" && styles.imageVertical,
        ]}
        imageStyle={{ borderRadius: 24, resizeMode: "cover" }}
      >
        {priceDisplay ? (
          <View style={styles.pricePill}>
            <Text style={styles.priceText}>{priceDisplay}</Text>
          </View>
        ) : null}
        {showLikeButton && (
          <TouchableOpacity style={styles.heartIcon} onPress={handleLikeToggle}>
            <MaterialCommunityIcons
              name={isLiked ? "heart" : "heart-outline"}
              size={20}
              color={isLiked ? theme.colors.secondaryGreen : "white"}
            />
          </TouchableOpacity>
        )}
      </ImageBackground>
      <View style={styles.detailsContainer}>
        <Text style={styles.title}>{item.title}</Text>
        {item.flight && item.nights && (
          <View style={styles.infoContainer}>
            <MaterialCommunityIcons
              name="airplane"
              size={14}
              color={theme.colors.textGray}
            />
            <Text style={styles.infoText}>
              {item.flight} • {item.nights}
            </Text>
          </View>
        )}
        {/* Add more info for weekend getaways if needed */}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    marginRight: 15,
    width: 250, // Consistent with trending card size
    backgroundColor: "white",
    borderRadius: 24,
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    marginBottom: 15, // Added for consistent spacing in lists
  },
  cardVertical: {
    width: "100%",
    marginRight: 0,
    marginBottom: 24,
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 8,
  },
  imageBackground: {
    width: "100%", // Switched from 250 to 100% so it fills container
    height: 300, // Adjusted height
    justifyContent: "space-between",
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: "hidden",
  },
  imageVertical: {
    height: 240, // Slightly shorter for vertical lists to fit better
  },
  heartIcon: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "rgba(255,255,255,0.3)",
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  pricePill: {
    position: "absolute",
    bottom: 10,
    left: 10,
    backgroundColor: theme.colors.primaryGold,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  priceText: {
    color: theme.colors.textDark,
    fontWeight: "bold",
    fontSize: 12,
  },
  detailsContainer: {
    padding: 20,
  },
  title: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 18, // Consistent with trending title size
    color: theme.colors.textDark,
  },
  infoContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 8,
  },
  infoText: {
    color: theme.colors.textGray,
    marginLeft: 8,
  },
});
