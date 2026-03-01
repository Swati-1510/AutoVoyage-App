import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
// expo-speech-recognition is a native module — requires dev client rebuild.
// Lazy-load so the app doesn't crash if the native module isn't compiled yet.
let ExpoSpeechRecognitionModule: any = null;
let useSpeechRecognitionEvent: (event: string, cb: (e: any) => void) => void = () => {};
try {
  const speechLib = require('expo-speech-recognition');
  ExpoSpeechRecognitionModule = speechLib.ExpoSpeechRecognitionModule;
  useSpeechRecognitionEvent = speechLib.useSpeechRecognitionEvent;
} catch (_) {}

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import React, { useEffect, useRef, useState } from "react";
import {
  Dimensions,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  KeyboardEvent,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import Markdown from "react-native-markdown-display";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import theme from "../../constants/theme";
import { useCustomAlert } from "../../context/AlertContext";
import { useAuth } from "../../context/AuthContext";
import { db } from "../../firebase/config";
import { searchFlights, searchHotels } from "../../services/amadeusService";
import { getCoTravelers } from "../../services/firebaseService";
import { runChat } from "../../services/geminiService";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

interface Message {
  id: string;
  role: "user" | "model";
  parts: { text: string }[];
  isTyping?: boolean;
  flightOptions?: any[];
  hotelOptions?: any[];
}

interface ChatSession {
  id: string;
  title: string;
  updatedAt: any;
  messages: Message[];
}

// ----------------------------------------------------
// UI Component: 3-Dot Animated Typing Indicator
// ----------------------------------------------------
const TypingIndicator = () => {
  const dot1 = useSharedValue(0.4);
  const dot2 = useSharedValue(0.4);
  const dot3 = useSharedValue(0.4);

  useEffect(() => {
    const timingConfig = { duration: 400 };
    dot1.value = withRepeat(
      withSequence(withTiming(1, timingConfig), withTiming(0.4, timingConfig)),
      -1,
      true,
    );
    dot2.value = withDelay(
      200,
      withRepeat(
        withSequence(
          withTiming(1, timingConfig),
          withTiming(0.4, timingConfig),
        ),
        -1,
        true,
      ),
    );
    dot3.value = withDelay(
      400,
      withRepeat(
        withSequence(
          withTiming(1, timingConfig),
          withTiming(0.4, timingConfig),
        ),
        -1,
        true,
      ),
    );
  }, []);

  const d1Style = useAnimatedStyle(() => ({
    opacity: dot1.value,
    transform: [{ scale: dot1.value }],
  }));
  const d2Style = useAnimatedStyle(() => ({
    opacity: dot2.value,
    transform: [{ scale: dot2.value }],
  }));
  const d3Style = useAnimatedStyle(() => ({
    opacity: dot3.value,
    transform: [{ scale: dot3.value }],
  }));

  return (
    <View style={styles.typingContainer}>
      <Animated.View style={[styles.typingDot, d1Style]} />
      <Animated.View style={[styles.typingDot, d2Style]} />
      <Animated.View style={[styles.typingDot, d3Style]} />
    </View>
  );
};

export default function AssistantScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, userProfile } = useAuth();
  const { showAlert } = useCustomAlert();

  // Chat States
  const [history, setHistory] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [flightResults, setFlightResults] = useState<any[] | null>(null);
  const [hotelResults, setHotelResults] = useState<any[] | null>(null);
  const [companions, setCompanions] = useState<any[]>([]);
  const flatListRef = useRef<FlatList>(null);

  // Sidebar States
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);

  const sidebarTranslateX = useSharedValue(-SCREEN_WIDTH * 0.75);
  const overlayOpacity = useSharedValue(0);

  // Speech-to-text state
  const [isRecording, setIsRecording] = useState(false);
  const micPulse = useSharedValue(1);
  const micPulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: micPulse.value }],
    opacity: micPulse.value > 1 ? 1 : 0.7 + (micPulse.value - 0.7) * 1.5,
  }));

  // Speech recognition events
  useSpeechRecognitionEvent("result", (event: any) => {
    if (event.results?.[0]) setInput(event.results[0].transcript);
  });
  useSpeechRecognitionEvent("end", () => {
    setIsRecording(false);
    micPulse.value = withTiming(1);
  });
  useSpeechRecognitionEvent("error", () => {
    setIsRecording(false);
    micPulse.value = withTiming(1);
  });

  const handleMicPress = async () => {
    if (!ExpoSpeechRecognitionModule) {
      showAlert('Voice Input', 'Voice input requires a dev client rebuild. Run: npx expo run:android');
      return;
    }
    if (isRecording) {
      ExpoSpeechRecognitionModule.stop();
      return;
    }
    try {
      const { granted } = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!granted) return;
      setInput('');
      setIsRecording(true);
      micPulse.value = withRepeat(
        withSequence(withTiming(1.25, { duration: 600 }), withTiming(1, { duration: 600 })),
        -1,
        false,
      );
      ExpoSpeechRecognitionModule.start({ lang: 'en-US', interimResults: true });
    } catch (e) {
      setIsRecording(false);
      micPulse.value = withTiming(1);
    }
  };

  // Android: smooth keyboard animation using reanimated
  const kbHeightSV = useSharedValue(0);
  const inputBarAndroidStyle = useAnimatedStyle(() => ({
    marginBottom: kbHeightSV.value,
  }));

  useEffect(() => {
    if (Platform.OS === "android") {
      const onShow = (e: KeyboardEvent) => {
        kbHeightSV.value = withTiming(e.endCoordinates.height, {
          duration: e.duration || 250,
        });
      };
      const onHide = (e: KeyboardEvent) => {
        kbHeightSV.value = withTiming(0, { duration: e.duration || 250 });
      };
      const showSub = Keyboard.addListener("keyboardDidShow", onShow);
      const hideSub = Keyboard.addListener("keyboardDidHide", onHide);
      return () => {
        showSub.remove();
        hideSub.remove();
      };
    }
  }, []);

  // Default Init Message
  const getInitMessage = (): Message => ({
    id: "init",
    role: "model",
    parts: [
      {
        text: `Good morning ${userProfile?.profile?.legalName?.split(" ")[0] || ""}! I am your AI travel concierge.`,
      },
    ],
  });

  // 1. Sidebar Animation Listener
  useEffect(() => {
    if (isSidebarOpen) {
      sidebarTranslateX.value = withTiming(0, { duration: 300 });
      overlayOpacity.value = withTiming(1, { duration: 300 });
      Keyboard.dismiss();
    } else {
      sidebarTranslateX.value = withTiming(-SCREEN_WIDTH * 0.75, {
        duration: 300,
      });
      overlayOpacity.value = withTiming(0, { duration: 300 });
    }
  }, [isSidebarOpen]);

  // 2. Load Chat Sessions
  useEffect(() => {
    if (!user) return;

    const chatsRef = collection(db, `users/${user.uid}/chats`);
    const q = query(chatsRef, orderBy("updatedAt", "desc"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const sessions: ChatSession[] = [];
      snapshot.forEach((doc) => {
        sessions.push({ id: doc.id, ...doc.data() } as ChatSession);
      });
      setChatSessions(sessions);

      // Automatically load the latest chat if none is selected and sessions exist
      if (currentChatId === null && sessions.length > 0) {
        setCurrentChatId(sessions[0].id);
        setHistory(sessions[0].messages || [getInitMessage()]);
      } else if (currentChatId === null && sessions.length === 0) {
        setHistory([getInitMessage()]);
      } else if (currentChatId && currentChatId !== "NEW_CHAT") {
        // Sync the opened chat if it gets updated remotely
        const activeSession = sessions.find((s) => s.id === currentChatId);
        if (activeSession) {
          setHistory((prev) => {
            const typingMsg = prev.find((m) => m.isTyping);
            const newHistory = activeSession.messages || [getInitMessage()];
            if (typingMsg) {
              return [typingMsg, ...newHistory];
            }
            return newHistory;
          });
        }
      }
    });

    return () => unsubscribe();
  }, [user, currentChatId]);

  // 3. Load Companions
  useEffect(() => {
    const loadCompanions = async () => {
      if (!user) return;
      try {
        const data = await getCoTravelers(user.uid);
        setCompanions(data);
      } catch (e) {
        console.error("Failed to load companions", e);
      }
    };
    loadCompanions();
  }, [user]);

  // 4. AUTO SCROLL
  useEffect(() => {
    if (history.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
      }, 100);
    }
  }, [history, flightResults]);

  const handleCreateNewChat = () => {
    setCurrentChatId("NEW_CHAT");
    setHistory([
      {
        id: Date.now().toString(),
        role: "model",
        parts: [{ text: "Ready for a new adventure! Where to next?" }],
      },
    ]);
    setFlightResults(null);
    setIsSidebarOpen(false);
  };

  const handleSelectChat = (session: ChatSession) => {
    setCurrentChatId(session.id);
    setHistory(session.messages || [getInitMessage()]);
    setFlightResults(null);
    setHotelResults(null);
    setIsSidebarOpen(false);
  };

  const handleDeleteChat = (sessionId: string, sessionTitle: string) => {
    showAlert(
      "Delete Chat",
      `Are you sure you want to delete "${sessionTitle}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            if (!user) return;
            try {
              await deleteDoc(doc(db, `users/${user.uid}/chats/${sessionId}`));
              if (currentChatId === sessionId) {
                handleCreateNewChat();
              }
            } catch (error) {
              console.error("Error deleting chat:", error);
              showAlert("Error", "Could not delete the chat.");
            }
          },
        },
      ],
    );
  };

  // Helper function to save messages to the current session or create a new one
  const saveChatHistory = async (
    newHistory: Message[],
    customTitle?: string,
  ) => {
    if (!user) return;
    const cleanHistory = newHistory.filter((msg) => !msg.isTyping);

    try {
      if (!currentChatId || currentChatId === "NEW_CHAT") {
        // Create new chat document
        const baseTitle = customTitle || "New Trip Plan";
        const newChatData = {
          title: baseTitle,
          messages: cleanHistory,
          updatedAt: serverTimestamp(),
        };
        const docRef = await addDoc(
          collection(db, `users/${user.uid}/chats`),
          newChatData,
        );
        setCurrentChatId(docRef.id);
      } else {
        // Update existing setup
        await updateDoc(doc(db, `users/${user.uid}/chats/${currentChatId}`), {
          messages: cleanHistory,
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      console.error("Error saving chat session", error);
    }
  };

  const handleSend = async (textOverride?: string) => {
    const textToSend = textOverride || input;
    if (textToSend.trim().length === 0 || loading) return;

    const userMessage: Message = {
      id: String(Date.now()),
      role: "user",
      parts: [{ text: textToSend }],
    };

    const updatedHistoryWithUser = [userMessage, ...history];
    setHistory(updatedHistoryWithUser);
    setInput("");
    setLoading(true);
    setFlightResults(null);
    setHotelResults(null);

    // Save immediately so the user message persists even before AI resonses
    // Generate a title dynamically if this is the first user message in a new chat
    let dynamicTitle = undefined;
    if (
      (!currentChatId || currentChatId === "NEW_CHAT") &&
      updatedHistoryWithUser.length <= 2
    ) {
      dynamicTitle =
        textToSend.slice(0, 20) + (textToSend.length > 20 ? "..." : "");
    }
    await saveChatHistory(updatedHistoryWithUser, dynamicTitle);

    // Push typing indicator object into state (not database)
    const typingMsgId = String(Date.now() + 1);
    setHistory((prev) => [
      { id: typingMsgId, role: "model", parts: [{ text: "" }], isTyping: true },
      ...prev,
    ]);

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

        let missingInfo = [];
        if (!command.origin) missingInfo.push("an origin city");
        if (!command.destination) missingInfo.push("a destination city");
        if (!command.date) missingInfo.push("a travel date");
        if (!command.travelClass) missingInfo.push("a preferred cabin class");

        if (missingInfo.length > 0) {
          const clarificationText = `I can help with that! Please tell me ${missingInfo.join(" and ")}.`;
          const updatedWithClarification = [
            {
              id: String(Date.now()),
              role: "model" as const,
              parts: [{ text: clarificationText }],
            },
            ...updatedHistoryWithUser,
          ];
          setHistory(updatedWithClarification);
          await saveChatHistory(updatedWithClarification);
        } else {
          const searchingMsg = {
            id: String(Date.now()),
            role: "model" as const,
            parts: [
              {
                text: `Searching flights from ${command.origin} to ${command.destination}...`,
              },
            ],
          };

          setHistory((prev) => [
            searchingMsg,
            ...prev.filter((m) => m.id !== typingMsgId),
          ]);

          // Add searching message to db as well
          const historyWithSearch = [searchingMsg, ...updatedHistoryWithUser];
          await saveChatHistory(historyWithSearch);

          searchFlights(
            command.origin,
            command.destination,
            command.date,
            command.travelClass,
          ).then(async (flights) => {
            if (flights.length > 0) {
              setFlightResults(flights);
              const successMessage = {
                id: String(Date.now() + 2),
                role: "model" as const,
                parts: [{ text: `I found ${flights.length} great options.` }],
                flightOptions: flights,
              };
              const newHist = [successMessage, ...historyWithSearch];
              setHistory(newHist);
              await saveChatHistory(newHist);
            } else {
              const failMessage = {
                id: String(Date.now() + 2),
                role: "model" as const,
                parts: [{ text: `I couldn't find any flights.` }],
              };
              const newHist = [failMessage, ...historyWithSearch];
              setHistory(newHist);
              await saveChatHistory(newHist);
            }
          });
        }
      } else if (
        cleanedResponse.startsWith("{") &&
        cleanedResponse.includes('"tool": "searchHotels"')
      ) {
        const command = JSON.parse(cleanedResponse);

        let missingInfo = [];
        if (!command.cityCode) missingInfo.push("a destination city");
        if (!command.checkInDate) missingInfo.push("a check-in date");
        if (!command.checkOutDate) missingInfo.push("a check-out date");

        if (missingInfo.length > 0) {
          const clarificationText = `I can help with hotels! Please tell me ${missingInfo.join(" and ")}.`;
          const updatedWithClarification = [
            {
              id: String(Date.now()),
              role: "model" as const,
              parts: [{ text: clarificationText }],
            },
            ...updatedHistoryWithUser,
          ];
          setHistory(updatedWithClarification);
          await saveChatHistory(updatedWithClarification);
        } else {
          const searchingMsg = {
            id: String(Date.now()),
            role: "model" as const,
            parts: [
              {
                text: `Searching for hotels in ${command.cityCode}...`,
              },
            ],
          };

          setHistory((prev) => [
            searchingMsg,
            ...prev.filter((m) => m.id !== typingMsgId),
          ]);

          const historyWithSearch = [searchingMsg, ...updatedHistoryWithUser];
          await saveChatHistory(historyWithSearch);

          searchHotels(
            command.cityCode,
            command.checkInDate,
            command.checkOutDate,
            command.guests || 2,
          ).then(async (hotels) => {
            if (hotels.length > 0) {
              setHotelResults(hotels);
              const successMessage = {
                id: String(Date.now() + 2),
                role: "model" as const,
                parts: [
                  { text: `I found ${hotels.length} great hotel options.` },
                ],
                hotelOptions: hotels,
              };
              const newHist = [successMessage, ...historyWithSearch];
              setHistory(newHist);
              await saveChatHistory(newHist);
            } else {
              const failMessage = {
                id: String(Date.now() + 2),
                role: "model" as const,
                parts: [
                  {
                    text: `I couldn't find any hotels matching your criteria.`,
                  },
                ],
              };
              const newHist = [failMessage, ...historyWithSearch];
              setHistory(newHist);
              await saveChatHistory(newHist);
            }
          });
        }
      } else {
        // Normal chat response
        const aiMessage = {
          id: String(Date.now()),
          role: "model" as const,
          parts: [{ text: responseText }],
        };
        const newHist = [aiMessage, ...updatedHistoryWithUser];
        setHistory(newHist);
        await saveChatHistory(newHist);
      }
    } catch (error) {
      console.error("Failed handling send", error);
      // Remove typing indicator on error
      setHistory((prev) => prev.filter((m) => m.id !== typingMsgId));
    } finally {
      setLoading(false);
    }
  };

  const handleBook = async (flight: any) => {
    if (!user) {
      showAlert("Login Required", "You must be logged in to book a flight.");
      return;
    }

    const flightParam = encodeURIComponent(JSON.stringify(flight));

    router.push({
      pathname: "/booking-modal",
      params: { flightData: flightParam },
    });
  };

  const markdownStyles = {
    body: { color: "#333", lineHeight: 22, fontSize: 14 },
    heading1: {
      fontFamily: "PlayfairDisplay_700Bold",
      fontSize: 18,
      marginTop: 8,
      marginBottom: 4,
      color: "#000",
      lineHeight: 24,
    },
    heading2: {
      fontFamily: "PlayfairDisplay_700Bold",
      fontSize: 17,
      marginTop: 8,
      marginBottom: 4,
      color: "#000",
      lineHeight: 22,
    },
    heading3: {
      fontFamily: "PlayfairDisplay_700Bold",
      fontSize: 16,
      marginTop: 6,
      marginBottom: 2,
      color: "#000",
      lineHeight: 20,
    },
    strong: { fontWeight: "bold" as const, color: "#000" },
    paragraph: { marginTop: 2, marginBottom: 2 },
    list_item: {
      marginTop: 1,
      marginBottom: 1,
      flexDirection: "row" as const,
      alignItems: "flex-start" as const,
      flexWrap: "wrap" as const,
      width: "100%" as any,
    },
    bullet_list_icon: {
      marginLeft: 0,
      marginRight: 8,
      fontSize: 14,
      color: "#333",
    },
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isModel = item.role === "model";

    if (isModel) {
      return (
        <View style={{ width: "100%", marginBottom: 8 }}>
          <View style={[styles.messageBubble, styles.aiBubble]}>
            {item.isTyping ? (
              <TypingIndicator />
            ) : (
              <Markdown style={markdownStyles}>{item.parts[0].text}</Markdown>
            )}
          </View>
          {item.flightOptions && item.flightOptions.length > 0 && <FlightResultsComponent results={item.flightOptions} />}
          {item.hotelOptions && item.hotelOptions.length > 0 && <HotelResultsComponent results={item.hotelOptions} />}
        </View>
      );
    }

    // User Message (Gradient)
    return (
      <View style={styles.userBubbleContainer}>
        <LinearGradient
          colors={["#D4AF37", "#C5A24D"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.messageBubble, styles.userBubbleGradient]}
        >
          <Text style={styles.userText}>{item.parts[0].text}</Text>
        </LinearGradient>
      </View>
    );
  };

  const FlightResultsComponent = ({ results }: { results: any[] }) => {
    if (!results || results.length === 0) return null;
    return (
      <View style={styles.resultsContainer}>
        {results.map((flight, index) => (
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

  const handleBookHotel = async (hotel: any) => {
    if (!user) {
      showAlert("Login Required", "You must be logged in to book a hotel.");
      return;
    }

    const hotelParam = encodeURIComponent(JSON.stringify(hotel));

    router.push({
      pathname: "/booking-modal",
      params: { hotelData: hotelParam },
    });
  };

  const HotelResultsComponent = ({ results }: { results: any[] }) => {
    if (!results || results.length === 0) return null;
    return (
      <View style={styles.resultsContainer}>
        {results.map((hotel, index) => (
          <View key={index} style={styles.flightCard}>
            <View style={{ flex: 1, marginRight: 10 }}>
              <Text style={styles.hotelName}>{hotel.name}</Text>
              <Text style={styles.hotelAddress}>{hotel.address}</Text>
              <Text style={styles.hotelPrice}>{hotel.price}</Text>

              <Text style={styles.flightTime}>
                {hotel.checkInDate} to {hotel.checkOutDate} • {hotel.guests}{" "}
                Guest{hotel.guests > 1 ? "s" : ""}
              </Text>
              <Text style={styles.flightDetails}>{hotel.rating}</Text>
            </View>
            <TouchableOpacity
              onPress={() => handleBookHotel(hotel)}
              style={styles.bookButton}
            >
              <Feather name="chevron-right" size={24} color="white" />
            </TouchableOpacity>
          </View>
        ))}
      </View>
    );
  };

  const overlayAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: overlayOpacity.value,
    };
  });

  const sidebarAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: sidebarTranslateX.value }],
    };
  });

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => setIsSidebarOpen(true)}
          style={styles.iconButton}
        >
          <Feather name="menu" size={24} color={theme.colors.textDark} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>AI Assistant</Text>
        <TouchableOpacity
          onPress={() => router.push("/(tabs)")}
          style={styles.iconButton}
        >
          <Feather name="x" size={24} color={theme.colors.textDark} />
        </TouchableOpacity>
      </View>

      {Platform.OS === "ios" ? (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior="padding"
          keyboardVerticalOffset={60}
        >
          <View style={{ flex: 1 }}>
            <FlatList
              ref={flatListRef}
              data={history}
              renderItem={renderMessage}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.chatContainer}
              inverted
              ListHeaderComponent={() => null}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
            />
          </View>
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
              styles.inputWrapper,
              { paddingBottom: Math.max(insets.bottom, 8) },
            ]}
          >
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.textInput}
                value={input}
                onChangeText={setInput}
                placeholder="Where to next?"
                placeholderTextColor={theme.colors.textGray}
                returnKeyType="send"
                onSubmitEditing={() => handleSend()}
              />
              <TouchableOpacity
                onPress={() => handleSend()}
                style={[
                  styles.sendButton,
                  loading && { backgroundColor: theme.colors.textGray },
                ]}
                disabled={loading}
              >
                <Feather name="arrow-up" size={20} color="white" />
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      ) : (
        <View style={{ flex: 1 }}>
          <View style={{ flex: 1 }}>
            <FlatList
              ref={flatListRef}
              data={history}
              renderItem={renderMessage}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.chatContainer}
              inverted
              ListHeaderComponent={() => null}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
            />
          </View>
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
          <Animated.View
            style={[
              styles.inputWrapper,
              { paddingBottom: 8 },
              inputBarAndroidStyle,
            ]}
          >
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.textInput}
                value={input}
                onChangeText={setInput}
                placeholder={
                  isRecording
                    ? "Listening…"
                    : "Message your travel concierge..."
                }
                placeholderTextColor={
                  isRecording ? theme.colors.primaryGold : theme.colors.textGray
                }
                returnKeyType="send"
                onSubmitEditing={() => handleSend()}
              />
              {/* Mic button */}
              <Animated.View style={micPulseStyle}>
                <TouchableOpacity
                  onPress={handleMicPress}
                  style={[
                    styles.micButton,
                    isRecording && styles.micButtonActive,
                  ]}
                >
                  <Feather
                    name="mic"
                    size={18}
                    color={isRecording ? "#fff" : theme.colors.textGray}
                  />
                </TouchableOpacity>
              </Animated.View>
              {/* Send button */}
              <TouchableOpacity
                onPress={() => handleSend()}
                style={[
                  styles.sendButton,
                  loading && { backgroundColor: theme.colors.textGray },
                ]}
                disabled={loading}
              >
                <Feather name="arrow-up" size={20} color="white" />
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      )}

      {/* --- SIDEBAR COMPONENTS --- */}
      {isSidebarOpen && (
        <TouchableWithoutFeedback onPress={() => setIsSidebarOpen(false)}>
          <Animated.View style={[styles.overlay, overlayAnimatedStyle]} />
        </TouchableWithoutFeedback>
      )}

      <Animated.View style={[styles.sidebar, sidebarAnimatedStyle]}>
        <SafeAreaView
          style={{ flex: 1, paddingTop: Platform.OS === "android" ? 40 : 0 }}
        >
          <View style={styles.sidebarHeader}>
            <Text style={styles.sidebarTitle}>Chat History</Text>
            <TouchableOpacity onPress={() => setIsSidebarOpen(false)}>
              <Feather name="x" size={24} color={theme.colors.textDark} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.newChatButton}
            onPress={handleCreateNewChat}
          >
            <Feather name="plus" size={20} color="white" />
            <Text style={styles.newChatText}>New Conversation</Text>
          </TouchableOpacity>

          <ScrollView style={styles.historyList}>
            {chatSessions.map((session) => (
              <TouchableOpacity
                key={session.id}
                style={[
                  styles.historyItem,
                  currentChatId === session.id && styles.activeHistoryItem,
                ]}
                onPress={() => handleSelectChat(session)}
              >
                <Feather
                  name="message-circle"
                  size={18}
                  color={
                    currentChatId === session.id
                      ? theme.colors.primaryGold
                      : theme.colors.textGray
                  }
                  style={{ marginRight: 10 }}
                />
                <View style={{ flex: 1 }}>
                  <Text
                    style={[
                      styles.historyItemTitle,
                      currentChatId === session.id && styles.activeHistoryTitle,
                    ]}
                    numberOfLines={1}
                  >
                    {session.title || "Trip Planning Session"}
                  </Text>
                  {session.updatedAt && (
                    <Text style={styles.historyItemDate}>
                      {new Date(
                        session.updatedAt.toDate(),
                      ).toLocaleDateString()}
                    </Text>
                  )}
                </View>
                <TouchableOpacity
                  style={{ padding: 4 }}
                  onPress={(e) => {
                    e.stopPropagation(); // Prevent triggering the row select
                    handleDeleteChat(
                      session.id,
                      session.title || "Trip Planning Session",
                    );
                  }}
                >
                  <Feather
                    name="trash-2"
                    size={18}
                    color={theme.colors.textGray}
                  />
                </TouchableOpacity>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </SafeAreaView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FAFAFA" }, // Subtle off-white background
  header: {
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "rgba(255,255,255,0.95)",
    zIndex: 10,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.05)",
  },
  headerTitle: {
    fontSize: 20,
    color: theme.colors.textDark,
    fontFamily: "PlayfairDisplay_700Bold",
  },
  iconButton: { padding: 8 },
  chatContainer: { paddingHorizontal: 20, paddingBottom: 20, paddingTop: 10 },
  messageBubble: {
    maxWidth: "85%",
    paddingHorizontal: 18,
    paddingVertical: 14,
    marginBottom: 12,
  },
  aiBubble: {
    backgroundColor: "white",
    alignSelf: "flex-start",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderBottomRightRadius: 20,
    borderBottomLeftRadius: 4, // speech bubble effect
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  userBubbleContainer: {
    alignSelf: "flex-end",
    shadowColor: "#C5A24D",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  userBubbleGradient: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 4, // speech bubble effect
  },
  aiText: { color: "#333", lineHeight: 24, fontSize: 15 },
  userText: { color: "white", lineHeight: 24, fontSize: 15, fontWeight: "500" },

  // Typing Indicator Styles
  typingContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 5,
    paddingHorizontal: 8,
  },
  typingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#C5A24D",
  },

  inputWrapper: {
    paddingHorizontal: 16,
    paddingTop: 10,
    backgroundColor: "transparent",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    borderRadius: 30,
    paddingHorizontal: 8,
    paddingVertical: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.03)",
  },
  textInput: {
    flex: 1,
    minHeight: 40,
    maxHeight: 100,
    paddingHorizontal: 16,
    fontSize: 15,
    color: theme.colors.textDark,
  },
  sendButton: {
    backgroundColor: theme.colors.primaryGold,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 10,
  },
  resultsContainer: { marginVertical: 15 },
  flightCard: {
    padding: 16,
    backgroundColor: "white",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.04)",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 15,
    elevation: 4,
  },
  airlineName: {
    fontSize: 14,
    color: "#666",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  routePriceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 6,
  },
  flightRoute: {
    fontWeight: "800",
    fontSize: 18,
    color: theme.colors.textDark,
  },
  flightPrice: {
    fontWeight: "900",
    fontSize: 18,
    color: theme.colors.primaryGold,
  },
  hotelName: {
    fontWeight: "800",
    fontSize: 16,
    color: theme.colors.textDark,
  },
  hotelAddress: {
    fontSize: 14,
    color: "#666",
    fontWeight: "600",
    marginTop: 4,
  },
  hotelPrice: {
    fontWeight: "900",
    fontSize: 16,
    color: theme.colors.primaryGold,
    marginTop: 6,
  },
  flightTime: { color: "#888", fontSize: 13, marginTop: 4, fontWeight: "500" },
  flightDetails: {
    color: "#999",
    fontSize: 12,
    marginTop: 6,
  },
  bookButton: {
    backgroundColor: theme.colors.textDark,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  chipsContainer: {
    paddingVertical: 10,
    paddingLeft: 16,
    backgroundColor: "transparent",
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: "white",
    borderRadius: 20,
    marginRight: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.02)",
  },
  chipText: { fontSize: 13, fontWeight: "600", color: theme.colors.textDark },

  // --- SIDEBAR STYLES ---
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.5)",
    zIndex: 99,
  },
  sidebar: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    width: SCREEN_WIDTH * 0.75,
    backgroundColor: "white",
    zIndex: 100,
    shadowColor: "#000",
    shadowOffset: { width: 2, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 15,
    elevation: 10,
  },
  sidebarHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  sidebarTitle: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 22,
    color: theme.colors.textDark,
  },
  newChatButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.textDark,
    margin: 20,
    padding: 14,
    borderRadius: 12,
  },
  newChatText: {
    color: "white",
    fontWeight: "600",
    fontSize: 16,
    marginLeft: 8,
  },
  historyList: {
    flex: 1,
    paddingHorizontal: 16,
  },
  historyItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 8,
  },
  activeHistoryItem: {
    backgroundColor: "#F8F5EE", // Slight gold hint
  },
  historyItemTitle: {
    fontSize: 15,
    color: theme.colors.textDark,
    fontWeight: "500",
  },
  activeHistoryTitle: {
    color: theme.colors.primaryGold,
    fontWeight: "700",
  },
  historyItemDate: {
    fontSize: 12,
    color: theme.colors.textGray,
    marginTop: 4,
  },
  micButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#F0EDE8",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 6,
  },
  micButtonActive: {
    backgroundColor: "#E53935",
  },
});
