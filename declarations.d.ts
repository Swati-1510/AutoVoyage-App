declare module '*.svg' {
  import React from 'react';
  import { SvgProps } from 'react-native-svg';
  const content: React.FC<SvgProps>;
  export default content;
}

interface Trip {
  id: string;
  from: string;
  to: string;
  date: string;
  time: string;
  flightNo: string;
  status: 'CONFIRMED' | 'PENDING' | 'COMPLETED';
}

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  type?: 'loading';
}

interface TrendingDestination {
  id: string;
  image: string;
  title: string;
  flight: string;
  nights: string;
  price: string;
}

interface WeekendGetaway {
  id: string;
  image: string;
  title: string;
  cost: string;
}