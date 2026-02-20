import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
  ScrollView,
  Keyboard,
  TouchableWithoutFeedback,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import theme from "../../constants/theme";
import { runChat } from "../../services/geminiService";
import { searchFlights } from "../../services/amadeusService";
import { createMockBooking } from "../../services/firebaseService";
import { useAuth } from "../../context/AuthContext";
import { doc, updateDoc, getDoc } from "firebase/firestore";
import { db } from "../../firebase/config";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface Message {
  id: string;
  role: "user" | "model";
  parts: { text: string }[];
  isTyping?: boolean;
}

const AssistantScreen = () => {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, userProfile } = useAuth();

  const [history, setHistory] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [flightResults, setFlightResults] = useState<any[] | null>(null);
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
                  text: `Good morning ${userProfile?.profile?.fullName?.split(" ")[0] || ""}! I am your AI travel concierge.`,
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
    loadHistory();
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
  }, [history, flightResults]); // Added flightResults to dependency to scroll when results appear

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
    const typingMessage: Message = {
      id: "typing",
      role: "model",
      parts: [{ text: "..." }],
      isTyping: true,
    };

    setHistory((prev) => [typingMessage, userMessage, ...prev]);
    setInput("");
    setLoading(true);
    setFlightResults(null);

    try {
      const apiHistory = history.filter((m) => !m.isTyping);
      const responseText = await runChat(apiHistory, textToSend, userProfile);
      const cleanedResponse = responseText
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();

      setHistory((prev) => {
        const filtered = prev.filter((msg) => msg.id !== "typing");
        if (
          cleanedResponse.startsWith("{") &&
          cleanedResponse.includes('"tool": "searchFlights"')
        ) {
          try {
            const command = JSON.parse(cleanedResponse);
            searchFlights(
              command.origin,
              command.destination,
              command.date,
            ).then((flights) => {
              const reply: Message = {
                id: String(Date.now() + 1),
                role: "model",
                parts: [
                  {
                    text:
                      flights.length > 0
                        ? `I found ${flights.length} options.`
                        : "No flights found.",
                  },
                ],
              };
              if (flights.length > 0) setFlightResults(flights);
              setHistory((curr) => [reply, ...filtered]);
            });
            return [
              {
                id: String(Date.now()),
                role: "model",
                parts: [{ text: "Searching flights..." }],
              },
              ...filtered,
            ];
          } catch (e) {
            return [
              {
                id: String(Date.now()),
                role: "model",
                parts: [{ text: "Error parsing flight data." }],
              },
              ...filtered,
            ];
          }
        }
        return [
          {
            id: String(Date.now()),
            role: "model",
            parts: [{ text: responseText }],
          },
          ...filtered,
        ];
      });
    } catch (error) {
      setHistory((prev) => prev.filter((msg) => msg.id !== "typing"));
      Alert.alert("Error", "Could not reach AI.");
    } finally {
      setLoading(false);
    }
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
        {flightResults.map((f, i) => (
          <View key={i} style={styles.flightCard}>
            <View>
              <Text style={styles.flightRoute}>
                {f.departure} ➔ {f.arrival}
              </Text>
              <Text style={styles.flightTime}>
                {f.time} • {f.duration}
              </Text>
            </View>
            <TouchableOpacity style={styles.bookButton}>
              <Text style={styles.bookButtonText}>{f.price}</Text>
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

      {/* --- FIX IS HERE --- */}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        // On Android, use 'undefined' to let the OS handle resize natively.
        // On iOS, use 'padding'.
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        // Offset accounts for the header height so input doesn't get hidden behind it on iOS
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

          {/* Quick Suggestions */}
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

          {/* Input Field Area */}
          <View
            style={[
              styles.inputContainer,
              // Only add bottom padding on iOS, Android handles it via windowSoftInputMode
              { paddingBottom: Platform.OS === "ios" ? Math.max(insets.bottom, 15) : 15 },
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
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "white" },
  header: {
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
    backgroundColor: "white", // Ensure header has background
    zIndex: 10,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: theme.colors.textDark,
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
    backgroundColor: "white", // Ensure input background is white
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
  },
  flightRoute: { fontWeight: "bold", fontSize: 16 },
  flightTime: { color: "gray", fontSize: 12 },
  bookButton: {
    backgroundColor: theme.colors.textDark,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  bookButtonText: { color: "white", fontWeight: "bold" },
  chipsContainer: { paddingVertical: 10, paddingLeft: 20 },
  chip: {
    padding: 8,
    backgroundColor: "#F3F4F6",
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: "#DDD",
  },
  chipText: { fontSize: 12, fontWeight: "600" },
});

export default AssistantScreen;