import { MaterialCommunityIcons } from "@expo/vector-icons";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  ImageBackground,
  Keyboard,
  KeyboardEvent,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import theme from "../../constants/theme";

const paperTextureUrl =
  "https://www.transparenttextures.com/patterns/paper.png";

interface NotesPanelProps {
  itemId: string;
  note: string;
  onNoteChange: (itemId: string, note: string) => void;
}

export const NotesPanel = ({ itemId, note, onNoteChange }: NotesPanelProps) => {
  const insets = useSafeAreaInsets();
  const [currentNote, setCurrentNote] = useState(note);
  const [isEditing, setIsEditing] = useState(false);
  const bottomAnim = useRef(new Animated.Value(0)).current;

  // When the item changes, reset state
  useEffect(() => {
    setCurrentNote(note);
    setIsEditing(false);
  }, [note, itemId]);

  // Keyboard listeners — the ONLY reliable approach for position:absolute panels
  useEffect(() => {
    const showEvent =
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent =
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const onShow = (e: KeyboardEvent) => {
      Animated.timing(bottomAnim, {
        toValue: e.endCoordinates.height - insets.bottom,
        duration: Platform.OS === "ios" ? e.duration || 250 : 200,
        useNativeDriver: false,
      }).start();
    };

    const onHide = (e: KeyboardEvent) => {
      Animated.timing(bottomAnim, {
        toValue: 0,
        duration: Platform.OS === "ios" ? e.duration || 250 : 200,
        useNativeDriver: false,
      }).start();
    };

    const showSub = Keyboard.addListener(showEvent, onShow);
    const hideSub = Keyboard.addListener(hideEvent, onHide);

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [insets.bottom]);

  const handleSave = () => {
    onNoteChange(itemId, currentNote);
    setIsEditing(false);
    Keyboard.dismiss();
  };

  return (
    <Animated.View style={[styles.panelWrapper, { bottom: bottomAnim }]}>
      <ImageBackground
        source={{ uri: paperTextureUrl }}
        style={styles.panelContainer}
        imageStyle={styles.panelBackgroundImage}
      >
        <View style={styles.header}>
          <Text style={styles.headerText}>My Travel Journal</Text>
          {isEditing ? (
            <TouchableOpacity style={styles.button} onPress={handleSave}>
              <MaterialCommunityIcons
                name="check"
                size={24}
                color={theme.colors.primaryGold}
              />
              <Text style={styles.buttonText}>Save</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.button}
              onPress={() => setIsEditing(true)}
            >
              <MaterialCommunityIcons
                name="pencil"
                size={20}
                color={theme.colors.primaryGold}
              />
              <Text style={styles.buttonText}>Edit</Text>
            </TouchableOpacity>
          )}
        </View>

        {isEditing ? (
          <TextInput
            style={[styles.textBase, styles.textInput]}
            value={currentNote}
            onChangeText={setCurrentNote}
            placeholder="What are you dreaming of for this trip?"
            placeholderTextColor={theme.colors.textGray}
            multiline
            autoFocus
          />
        ) : (
          <Text style={[styles.textBase, styles.noteText]}>
            {note || 'No notes yet. Tap "Edit" to add your thoughts!'}
          </Text>
        )}
      </ImageBackground>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  panelWrapper: {
    position: "absolute",
    left: 0,
    right: 0,
  },
  panelContainer: {
    backgroundColor: "rgba(255, 251, 239, 0.98)",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 24,
    paddingBottom: 32,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: -10 },
    shadowRadius: 20,
    elevation: 20,
    overflow: "hidden",
  },
  panelBackgroundImage: {
    opacity: 0.2,
    resizeMode: "repeat",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.primaryGold,
    paddingBottom: 10,
    backgroundColor: "transparent",
  },
  headerText: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 22,
    color: theme.colors.textDark,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.primaryGold + "30",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  buttonText: {
    marginLeft: 8,
    fontWeight: "bold",
    color: theme.colors.primaryGold,
  },
  textBase: {
    fontSize: 16,
    lineHeight: 24,
    color: theme.colors.textDark,
    backgroundColor: "transparent",
  },
  noteText: {
    fontStyle: "italic",
    color: theme.colors.textGray,
  },
  textInput: {
    minHeight: 100,
    textAlignVertical: "top",
  },
});
