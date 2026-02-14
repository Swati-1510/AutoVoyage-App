import React from 'react';
import { View, Text } from 'react-native';
import theme from '../constants/theme';

interface TicketCardProps {
  date: string;
  route: string;
  status: string;
}

const TicketCard: React.FC<TicketCardProps> = ({ date, route, status }) => {
  return (
    <View className="bg-white rounded-xl shadow-xl p-4 flex-row items-center justify-between mx-4 my-2">
      {/* Left Side: Date */}
      <View className="flex-1">
        <Text style={{ fontFamily: theme.fonts.header, fontSize: 24, color: theme.colors.textDark }}>
          {date}
        </Text>
      </View>

      {/* Middle: Route */}
      <View className="flex-2 items-center">
        <Text style={{ fontFamily: theme.fonts.body, fontSize: 16, color: theme.colors.textDark }}>
          {route}
        </Text>
      </View>

      {/* Right Side: Status Pill */}
      <View className="flex-1 items-end">
        <View className="px-3 py-1 rounded-full" style={{ backgroundColor: theme.colors.secondaryGreen }}>
          <Text className="text-white text-xs uppercase" style={{ fontFamily: theme.fonts.body }}>
            {status}
          </Text>
        </View>
      </View>
    </View>
  );
};

export default TicketCard;
