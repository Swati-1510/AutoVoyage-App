import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, StyleProp, ViewStyle } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import theme from '../../constants/theme';
import { getOptimizedUrl } from '../../utils/imageUtils'; // Import getOptimizedUrl

// Define a handwritten-style font if available, otherwise fallback
const handwriteFont = 'Your-Handwritten-Font'; // Replace with a real font if you add one

interface PolaroidCardProps {
  item: {
    id: string;
    image: string;
    title: string;
  };
  onRemove: (itemId: string) => void;
  style?: StyleProp<ViewStyle>; // Add style prop
}

export const PolaroidCard = ({ item, onRemove, style }: PolaroidCardProps) => {
  const optimizedImageUrl = getOptimizedUrl(item.image, item.title);
  return (
    <View style={[styles.cardContainer, style]}>
    <View style={styles.imageContainer}>
      <Image source={{ uri: optimizedImageUrl }} style={styles.image} />
      <View style={styles.innerShadow} />
    </View>
      <View style={styles.textContainer}>
        <Text style={styles.title}>{item.title}</Text>
        <TouchableOpacity onPress={() => onRemove(item.id)} style={styles.removeButton}>
          <MaterialCommunityIcons name="heart" size={24} color={theme.colors.textGray} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    width: 280,
    height: 340,
    backgroundColor: '#fdfdfd',
    borderRadius: 8,
    padding: 12,
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    // marginHorizontal: 20, // Space between cards in the carousel
    alignItems: 'center',
  },
  imageContainer: {
    width: '100%',
    height: 250,
    borderRadius: 1, // Slight rounding to soften edges
    overflow: 'hidden',
    backgroundColor: '#F0F0F0',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  innerShadow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderWidth: 4,
    borderColor: 'rgba(0,0,0,0.08)',
    borderRadius: 1,
  },
  textContainer: {
    flex: 1,
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
  },
  title: {
    // fontFamily: handwriteFont, // Use a custom handwritten font for effect
    fontSize: 20,
    color: theme.colors.textDark,
    fontWeight: '600',
  },
  removeButton: {
    padding: 5,
  },
});
