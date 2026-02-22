import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import theme from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import { db } from "../../firebase/config";
import { searchFlights } from "../../services/amadeusService";
import {
  createMockBooking,
  getCoTravelers,
} from "../../services/firebaseService";
import { runChat } from "../../services/geminiService";

interface Message {
  id: string;
  role: "user" | "model";
  parts: { text: string }[];
  isTyping?: boolean;
}

export default function AssistantScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, userProfile } = useAuth();

  const [history, setHistory] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [flightResults, setFlightResults] = useState<any[] | null>(null);
  const [companions, setCompanions] = useState<any[]>([]);
  const flatListRef = useRef<FlatList>(null);

  // 1. LOAD HISTORY
  useEffect(() => {
    const loadHistory = async () => {
      if (!user) return;
      setLoading(true);
      try {
        const docRef = doc(db, "users", user.uid);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists() && docSnap.data().currentChat?.length > 0) {
          setHistory(docSnap.data().currentChat);
        } else {
          setHistory([
            {
              id: "init",
              role: "model",
              parts: [
                {
                  text: `Good morning ${userProfile?.profile?.legalName?.split(" ")[0] || ""}! I am your AI travel concierge.`,
                },
              ],
            },
          ]);
        }
      } catch (e) {
        console.error("Failed to load chat", e);
      } finally {
        setLoading(false);
      }
    };
    const loadCompanions = async () => {
      if (!user) return;
      try {
        const data = await getCoTravelers(user.uid);
        setCompanions(data);
      } catch (e) {
        console.error("Failed to load companions", e);
      }
    };
    loadHistory();
    loadCompanions();
  }, [user]);

  // 2. SAVE HISTORY
  useEffect(() => {
    const saveHistory = async () => {
      if (!user || history.length <= 1) return;
      const cleanHistory = history.filter((msg) => !msg.isTyping);
      try {
        await updateDoc(doc(db, "users", user.uid), {
          currentChat: cleanHistory,
        });
      } catch (e) {
        console.error("Error saving chat", e);
      }
    };
    saveHistory();
  }, [history, user]);

  // 3. AUTO SCROLL
  useEffect(() => {
    if (history.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
      }, 100);
    }
  }, [history, flightResults]);

  const handleClearChat = () => {
    Alert.alert("New Chat", "Start a new planning session?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Yes",
        onPress: async () => {
          setHistory([
            {
              id: Date.now().toString(),
              role: "model",
              parts: [{ text: "Ready for a new adventure! Where to next?" }],
            },
          ]);
          setFlightResults(null);
          if (user)
            await updateDoc(doc(db, "users", user.uid), { currentChat: [] });
        },
      },
    ]);
  };

  const handleSend = async (textOverride?: string) => {
    const textToSend = textOverride || input;
    if (textToSend.trim().length === 0 || loading) return;

    const userMessage: Message = {
      id: String(Date.now()),
      role: "user",
      parts: [{ text: textToSend }],
    };
    setHistory((prev) => [userMessage, ...prev]);
    setInput("");
    setLoading(true);
    setFlightResults(null);

    try {
      const apiHistory = history.filter((m) => !m.isTyping);
      const responseText = await runChat(
        apiHistory,
        textToSend,
        userProfile,
        companions,
      );
      const cleanedResponse = responseText
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();

      if (
        cleanedResponse.startsWith("{") &&
        cleanedResponse.includes('"tool": "searchFlights"')
      ) {
        const command = JSON.parse(cleanedResponse);

        // --- NEW CLARIFICATION LOGIC ---
        let missingInfo = [];
        if (!command.origin) missingInfo.push("an origin city");
        if (!command.destination) missingInfo.push("a destination city");
        if (!command.date) missingInfo.push("a travel date");
        if (!command.travelClass) missingInfo.push("a preferred cabin class");

        if (missingInfo.length > 0) {
          // If info is missing, ask the user for it.
          const clarificationText = `I can help with that! Please tell me ${missingInfo.join(" and ")}.`;
          const clarificationMsg: Message = {
            id: String(Date.now()),
            role: "model",
            parts: [{ text: clarificationText }],
          };
          setHistory((prev) => [clarificationMsg, ...prev]);
        } else {
          // All info is present, execute the search.
          const thinkingMsg: Message = {
            id: String(Date.now()),
            role: "model",
            parts: [
              {
                text: `Searching flights from ${command.origin} to ${command.destination}...`,
              },
            ],
          };
          setHistory((prev) => [thinkingMsg, ...prev]);

          searchFlights(
            command.origin,
            command.destination,
            command.date,
            command.travelClass,
          ).then((flights) => {
            // Remove thinking message and add results
            setHistory((curr) =>
              curr.filter((msg) => msg.id !== thinkingMsg.id),
            );

            if (flights.length > 0) {
              setFlightResults(flights);
              const successMsg: Message = {
                id: String(Date.now() + 1),
                role: "model",
                parts: [{ text: `I found ${flights.length} great options.` }],
              };
              setHistory((curr) => [successMsg, ...curr]);
            } else {
              const failMsg: Message = {
                id: String(Date.now() + 1),
                role: "model",
                parts: [{ text: `I couldn't find any flights.` }],
              };
              setHistory((curr) => [failMsg, ...curr]);
            }
          });
        }
      } else {
        // Normal chat response
        const aiMsg: Message = {
          id: String(Date.now()),
          role: "model",
          parts: [{ text: responseText }],
        };
        setHistory((prev) => [aiMsg, ...prev]);
      }
    } catch (error) {
      // ... error handling
    } finally {
      setLoading(false);
    }
  };

  const handleBook = async (flight: any) => {
    if (!user) {
      Alert.alert("Login Required", "You must be logged in to book a flight.");
      return;
    }
    Alert.alert(
      "Confirm Booking",
      `Book flight ${flight.flightNo} for ${flight.price}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Book Now",
          onPress: async () => {
            const result = await createMockBooking(user.uid, flight);
            if (result.success) {
              Alert.alert(
                "Success!",
                `Your flight has been booked. Your PNR is ${result.pnr}`,
              );
              setFlightResults(null);
            } else {
              Alert.alert(
                "Booking Failed",
                "Something went wrong. Please try again.",
              );
            }
          },
        },
      ],
    );
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isModel = item.role === "model";
    return (
      <View
        style={[
          styles.messageBubble,
          isModel ? styles.aiBubble : styles.userBubble,
        ]}
      >
        {item.isTyping ? (
          <ActivityIndicator size="small" color={theme.colors.primaryGold} />
        ) : (
          <Text style={isModel ? styles.aiText : styles.userText}>
            {item.parts[0].text}
          </Text>
        )}
      </View>
    );
  };

  const FlightResultsComponent = () => {
    if (!flightResults) return null;
    return (
      <View style={styles.resultsContainer}>
        {flightResults.map((flight, index) => (
          <View key={index} style={styles.flightCard}>
            <View style={{ flex: 1, marginRight: 10 }}>
              <Text style={styles.airlineName}>
                {flight.airlineName || flight.airlineCode}
              </Text>
              <View style={styles.routePriceRow}>
                <Text style={styles.flightRoute}>
                  {flight.departure} ➔ {flight.arrival}
                </Text>
                <Text style={styles.flightPrice}>{flight.price}</Text>
              </View>
              <Text style={styles.flightTime}>
                {flight.departureTime} - {flight.arrivalTime} ({flight.duration}
                )
              </Text>
              <Text style={styles.flightDetails}>
                {flight.numberOfStops === 0
                  ? "Non-stop"
                  : `${flight.numberOfStops} stop(s)`}{" "}
                • {flight.cabinClass}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => handleBook(flight)}
              style={styles.bookButton}
            >
              <Feather name="chevron-right" size={24} color="white" />
            </TouchableOpacity>
          </View>
        ))}
      </View>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.iconButton}
        >
          <Feather name="arrow-left" size={24} color={theme.colors.textDark} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>AI Assistant</Text>
        <TouchableOpacity onPress={handleClearChat} style={styles.iconButton}>
          <Feather name="refresh-cw" size={20} color={theme.colors.textDark} />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 60 : 0}
      >
        <View style={{ flex: 1 }}>
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View style={{ flex: 1 }}>
              <FlatList
                ref={flatListRef}
                data={history}
                renderItem={renderMessage}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.chatContainer}
                inverted
                ListHeaderComponent={FlightResultsComponent}
              />
            </View>
          </TouchableWithoutFeedback>

          {history.length < 3 && (
            <View style={styles.chipsContainer}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {["Flights to Goa", "Weekend Trip", "Cheap flights"].map(
                  (chip, i) => (
                    <TouchableOpacity
                      key={i}
                      style={styles.chip}
                      onPress={() => handleSend(chip)}
                    >
                      <Text style={styles.chipText}>{chip}</Text>
                    </TouchableOpacity>
                  ),
                )}
              </ScrollView>
            </View>
          )}

          <View
            style={[
              styles.inputContainer,
              { paddingBottom: Math.max(insets.bottom, 15) },
            ]}
          >
            <TextInput
              style={styles.textInput}
              value={input}
              onChangeText={setInput}
              placeholder="Tap to chat..."
              placeholderTextColor={theme.colors.textGray}
              returnKeyType="send"
              onSubmitEditing={() => handleSend()}
            />
            <TouchableOpacity
              onPress={() => handleSend()}
              style={styles.sendButton}
              disabled={loading}
            >
              <Feather name="arrow-up" size={24} color="white" />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "white" },
  header: {
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
    backgroundColor: "white",
    zIndex: 10,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: theme.colors.textDark,
    fontFamily: "PlayfairDisplay_700Bold",
  },
  iconButton: { padding: 8 },
  chatContainer: { paddingHorizontal: 20, paddingBottom: 10 },
  messageBubble: {
    maxWidth: "85%",
    padding: 15,
    borderRadius: 20,
    marginBottom: 10,
  },
  aiBubble: {
    backgroundColor: "#F3F4F6",
    alignSelf: "flex-start",
    borderTopLeftRadius: 5,
  },
  userBubble: {
    backgroundColor: theme.colors.primaryGold,
    alignSelf: "flex-end",
    borderTopRightRadius: 5,
  },
  aiText: { color: theme.colors.textDark, lineHeight: 22 },
  userText: { color: "white", lineHeight: 22 },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    backgroundColor: "white",
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
  },
  textInput: {
    flex: 1,
    height: 45,
    backgroundColor: "#F3F4F6",
    borderRadius: 25,
    paddingHorizontal: 20,
    marginRight: 10,
  },
  sendButton: {
    backgroundColor: theme.colors.primaryGold,
    width: 45,
    height: 45,
    borderRadius: 22.5,
    alignItems: "center",
    justifyContent: "center",
  },
  resultsContainer: { marginVertical: 10 },
  flightCard: {
    padding: 15,
    backgroundColor: "white",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#EEE",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 3,
  },
  // --- NEW STYLES FOR THE DETAILED FLIGHT CARD ---
  airlineName: {
    fontSize: 16,
    color: theme.colors.textDark,
    fontWeight: "bold",
  },
  routePriceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
  },
  flightRoute: {
    fontWeight: "bold",
    fontSize: 20,
    color: theme.colors.textDark,
  },
  flightPrice: {
    fontWeight: "bold",
    fontSize: 18,
    color: theme.colors.primaryGold,
  },
  flightTime: { color: "gray", fontSize: 12, marginTop: 4 },
  flightDetails: {
    color: "gray",
    fontSize: 12,
    marginTop: 8,
    fontStyle: "italic",
  },
  bookButton: {
    backgroundColor: theme.colors.textDark,
    padding: 12,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  bookButtonText: { color: "white", fontWeight: "bold" },
  chipsContainer: {
    paddingVertical: 10,
    paddingLeft: 20,
    backgroundColor: "white",
  },
  chip: {
    padding: 10,
    backgroundColor: "#F3F4F6",
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: "#DDD",
  },
  chipText: { fontSize: 12, fontWeight: "600" },
});
