interface Colors {
  background: string;
  primaryGold: string;
  secondaryGreen: string;
  textDark: string;
  textGray: string;
  light: {
    tint: string;
    icon: string;
  };
  dark: {
    tint: string;
    icon: string;
  };
}

interface Fonts {
  header: string;
  body: string;
}

interface Theme {
  colors: Colors;
  fonts: Fonts;
}

const theme: Theme = {
  colors: {
    background: '#FAF9F6',
    primaryGold: '#D4AF37',
    secondaryGreen: '#1B4D3E',
    textDark: '#3E2723',
    textGray: '#888',
    light: {
      tint: '#D4AF37', // Assuming primaryGold for tint in light mode
      icon: '#3E2723', // Assuming textDark for icon in light mode
    },
    dark: {
      tint: '#D4AF37', // Assuming primaryGold for tint in dark mode
      icon: '#3E2723', // Assuming textDark for icon in dark mode
    },
  },
  fonts: {
    header: 'PlayfairDisplay_700Bold',
    body: 'Lato_400Regular',
  },
};

export default theme;
