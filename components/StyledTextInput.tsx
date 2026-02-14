import React, { useState } from 'react';
import { View, Text, TextInput, TextInputProps } from 'react-native'; // Import TextInputProps
import theme from '../constants/theme';

interface StyledTextInputProps extends TextInputProps { // Extend TextInputProps
  label?: string; // label is optional
  placeholder?: string; // placeholder is optional
}

const StyledTextInput: React.FC<StyledTextInputProps> = ({ label, placeholder, ...props }) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View className="mb-4">
      {label && (
        <Text
          className="text-sm mb-1"
          style={{ color: theme.colors.textDark }}
        >
          {label}
        </Text>
      )}
      <TextInput
        className="py-3 px-4 rounded-lg text-base"
        style={{
          backgroundColor: theme.colors.background,
          color: theme.colors.textDark,
          borderColor: isFocused ? theme.colors.primaryGold : 'transparent',
          borderWidth: 1,
        }}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.textDark + '80'} // Faded version of textDark
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        {...props}
      />
    </View>
  );
};

export default StyledTextInput;
