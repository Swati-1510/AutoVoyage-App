/**
 * Learn more about light and dark modes:
 * https://docs.expo.dev/guides/color-schemes/
 */

import Colors from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export function useThemeColor(
  props: { light?: string; dark?: string },
  colorName: keyof Omit<typeof Colors.colors, 'light' | 'dark'> | keyof typeof Colors.colors.light
) {
  const theme = useColorScheme() ?? 'light';
  const colorFromProps = props[theme];

  if (colorFromProps) {
    return colorFromProps;
  } else {
    // Check if colorName refers to a direct string property in Colors.colors (e.g., 'background', 'textDark')
    type DirectColorKeys = keyof Omit<typeof Colors.colors, 'light' | 'dark'>;
    if (Object.prototype.hasOwnProperty.call(Colors.colors, colorName) && typeof Colors.colors[colorName as DirectColorKeys] === 'string') {
      return Colors.colors[colorName as DirectColorKeys];
    }

    // Check if colorName refers to a string property within the theme-specific colors (e.g., 'tint', 'icon')
    type ThemeSpecificColorKeys = keyof typeof Colors.colors.light;
    const themeColors = Colors.colors[theme];
    if (Object.prototype.hasOwnProperty.call(themeColors, colorName) && typeof themeColors[colorName as ThemeSpecificColorKeys] === 'string') {
      return themeColors[colorName as ThemeSpecificColorKeys];
    }
    
    // Fallback if colorName is not found
    console.warn(`Color '${colorName}' not found for theme '${theme}'. Returning 'red'.`);
    return 'red';
  }
}
