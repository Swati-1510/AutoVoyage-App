import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, TextInput, Share, Platform } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import theme from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';

// Assuming a common interface for destination items
interface Destination {
  id: string;
  image: string;
  title: string;
  price?: string;
  cost?: string;
  flight?: string;
  nights?: string;
}

interface FavoriteDestinationCardProps {
  item: Destination;
  note?: string;
  onNoteChange: (itemId: string, note: string) => void;
  onRemove: (itemId: string) => void;
}

export const FavoriteDestinationCard = ({ item, note, onNoteChange, onRemove }: FavoriteDestinationCardProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [currentNote, setCurrentNote] = useState(note || '');

  const handleSaveNote = () => {
    onNoteChange(item.id, currentNote);
    setIsEditing(false);
  };

  const handleShareItem = async () => {
    try {
      await Share.share({
        message: `Check out this destination I want to visit: ${item.title}!`,
        // You can add a URL here if you have a web version
        // url: `https://yourapp.com/destination/${item.id}`
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  return (
    <View style={styles.cardContainer}>
      <Image source={{ uri: item.image }} style={styles.image} />
      <View style={styles.overlay}>
        <View style={styles.header}>
          <Text style={styles.title}>{item.title}</Text>
          <View style={styles.iconRow}>
            <TouchableOpacity onPress={handleShareItem} style={styles.iconButton}>
              <MaterialCommunityIcons name="share-variant" size={24} color="white" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => onRemove(item.id)} style={styles.iconButton}>
              <MaterialCommunityIcons name="heart" size={24} color={theme.colors.secondaryGreen} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.noteSection}>
          {isEditing ? (
            <View>
              <TextInput
                style={styles.textInput}
                value={currentNote}
                onChangeText={setCurrentNote}
                placeholder="Add your travel thoughts..."
                placeholderTextColor={theme.colors.textGray}
                multiline
              />
              <TouchableOpacity style={styles.saveButton} onPress={handleSaveNote}>
                <Text style={styles.saveButtonText}>Save Note</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity onPress={() => setIsEditing(true)}>
              <Text style={styles.noteText}>{note || 'Tap to add a note...'}</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    marginHorizontal: 16,
    marginVertical: 12,
    borderRadius: 24,
    backgroundColor: theme.colors.background,
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    height: 400, // Increased height for a more prominent look
  },
  image: {
    width: '100%',
    height: '100%',
    borderRadius: 24,
    resizeMode: 'cover',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 24,
    padding: 20,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  title: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 28,
    color: 'white',
    flex: 1,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: -1, height: 1 },
    textShadowRadius: 10,
  },
  iconRow: {
    flexDirection: 'row',
  },
  iconButton: {
    marginLeft: 16,
    padding: 4,
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderRadius: 20,
  },
  noteSection: {
    // Note styles will go here
  },
  noteText: {
    fontSize: 16,
    color: 'white',
    fontStyle: 'italic',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: -1, height: 1 },
    textShadowRadius: 5,
  },
  textInput: {
    fontSize: 16,
    color: 'white',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 8,
    padding: 12,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  saveButton: {
    backgroundColor: theme.colors.primaryGold,
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignSelf: 'flex-end',
    marginTop: 10,
  },
  saveButtonText: {
    color: theme.colors.textDark,
    fontWeight: 'bold',
  },
});
