import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ImageBackground } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import theme from '../../constants/theme';

const paperTextureUrl = 'https://www.transparenttextures.com/patterns/paper.png';

interface NotesPanelProps {
  itemId: string;
  note: string;
  onNoteChange: (itemId: string, note: string) => void;
}

export const NotesPanel = ({ itemId, note, onNoteChange }: NotesPanelProps) => {
  const [currentNote, setCurrentNote] = useState(note);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    // Update local state if the selected item (and its note) changes
    setCurrentNote(note);
    setIsEditing(false); // Reset editing state when item changes
  }, [note, itemId]);

  const handleSave = () => {
    onNoteChange(itemId, currentNote);
    setIsEditing(false);
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.keyboardView}
    >
      <ImageBackground 
        source={{ uri: paperTextureUrl }}
        style={styles.panelContainer}
        imageStyle={styles.panelBackgroundImage}
      >
        <View style={styles.header}>
          <Text style={styles.headerText}>My Travel Journal</Text>
          {isEditing ? (
            <TouchableOpacity style={styles.button} onPress={handleSave}>
              <MaterialCommunityIcons name="check" size={24} color={theme.colors.primaryGold} />
              <Text style={styles.buttonText}>Save</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.button} onPress={() => setIsEditing(true)}>
              <MaterialCommunityIcons name="pencil" size={20} color={theme.colors.primaryGold} />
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
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  keyboardView: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  panelContainer: {
    backgroundColor: 'rgba(255, 251, 239, 0.98)', // Creamy, paper-like color
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 24,
    paddingBottom: 40, // Extra padding for home indicator
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: -10 },
    shadowRadius: 20,
    elevation: 20,
    overflow: 'hidden', // Ensures texture respects border radius
  },
  panelBackgroundImage: {
    opacity: 0.2,
    resizeMode: 'repeat',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.primaryGold,
    paddingBottom: 10,
    backgroundColor: 'transparent', // Ensure header has no background
  },
  headerText: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 22,
    color: theme.colors.textDark,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.primaryGold + '30', // Light gold background
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  buttonText: {
    marginLeft: 8,
    fontWeight: 'bold',
    color: theme.colors.primaryGold,
  },
  textBase: {
    fontSize: 16,
    lineHeight: 24,
    color: theme.colors.textDark,
    backgroundColor: 'transparent',
  },
  noteText: {
    fontStyle: 'italic',
    color: theme.colors.textGray,
  },
  textInput: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
});
