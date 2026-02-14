import React from 'react';
import { TouchableOpacity, Text } from 'react-native';
import theme from '../constants/theme';

interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
}

const PrimaryButton: React.FC<PrimaryButtonProps> = ({ title, onPress }) => {
  return (
    <TouchableOpacity
      className="py-3 px-6 rounded-lg items-center justify-center"
      style={{ backgroundColor: theme.colors.primaryGold }}
      onPress={onPress}
    >
      <Text
        className="uppercase font-bold text-lg"
        style={{ color: theme.colors.textDark }}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
};

export default PrimaryButton;
