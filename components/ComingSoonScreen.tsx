import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const ComingSoonScreen = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Coming Soon!</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FDFCF9',
  },
  text: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#3E2723',
  },
});

export default ComingSoonScreen;
