import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import theme from "../../constants/theme";

interface Message {
  id: string;
  text: string;
  sender: "ai" | "user";
  type?: "loading";
}

const initialMessages: Message[] = [
  {
    id: "1",
    text: "Good morning, where does your journey take you? I am ready to curate your next exclusive experience.",
    sender: "ai",
  },
  {
    id: "2",
    text: "Find me a first-class flight to Tokyo next Friday. Prefer non-stop via Vistara if available.",
    sender: "user",
  },
  { id: "3", text: "Searching for flights...", sender: "ai", type: "loading" },
];

const AssistantScreen = () => {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState("");

  const handleSend = () => {
    if (input.trim().length === 0) return;
    const newMessage: Message = {
      id: String(Date.now()),
      text: input,
      sender: "user",
    };
    setMessages((prev) => [...prev, newMessage]);
    setInput("");
    // Simulate AI response
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: String(Date.now() + 1),
          text: "Of course, searching for that now...",
          sender: "ai",
        },
      ]);
    }, 1500);
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isUser = item.sender === "user";
    return (
      <View
        style={[
          styles.messageBubble,
          isUser ? styles.userBubble : styles.aiBubble,
        ]}
      >
        <Text style={isUser ? styles.userText : styles.aiText}>
          {item.text}
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Assistant</Text>
      </View>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={100}
      >
        <FlatList
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.chatContainer}
          inverted
        />
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.textInput}
            value={input}
            onChangeText={setInput}
            placeholder="Ask anything..."
            placeholderTextColor={theme.colors.textGray}
          />
          <TouchableOpacity onPress={handleSend} style={styles.sendButton}>
            <Feather name="arrow-up" size={20} color="white" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  header: { padding: 16, borderBottomWidth: 1, borderBottomColor: "#F0F0F0" },
  headerTitle: {
    fontFamily: "PlayfairDisplay-Bold",
    fontSize: 20,
    color: theme.colors.textDark,
  },
  chatContainer: { padding: 20, flexDirection: "column-reverse" },
  messageBubble: {
    maxWidth: "80%",
    padding: 12,
    borderRadius: 20,
    marginBottom: 10,
  },
  aiBubble: {
    backgroundColor: "#F3F4F6",
    alignSelf: "flex-start",
    borderBottomLeftRadius: 5,
  },
  userBubble: {
    backgroundColor: theme.colors.primaryGold,
    alignSelf: "flex-end",
    borderBottomRightRadius: 5,
  },
  aiText: { color: theme.colors.textDark },
  userText: { color: "white" },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
  },
  textInput: {
    flex: 1,
    height: 40,
    backgroundColor: "#F3F4F6",
    borderRadius: 25,
    paddingHorizontal: 20,
    marginRight: 10,
  },
  sendButton: {
    backgroundColor: theme.colors.primaryGold,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
});

export default AssistantScreen;
