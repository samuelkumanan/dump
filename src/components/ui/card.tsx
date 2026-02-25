import { View, type ViewStyle } from 'react-native';
import type { ReactNode } from 'react';
import { colors } from '@/theme/colors';

interface CardProps {
  children: ReactNode;
  style?: ViewStyle;
  variant?: 'default' | 'lavender' | 'pink' | 'beige' | 'blue' | 'mint';
}

const variantColors: Record<string, string> = {
  default: colors.card,
  lavender: colors.lavenderLight,
  pink: colors.softPinkLight,
  beige: colors.beigeLight,
  blue: colors.softBlueLight,
  mint: colors.mintLight,
};

export function Card({ children, style, variant = 'default' }: CardProps) {
  return (
    <View
      style={{
        backgroundColor: variantColors[variant],
        borderRadius: 20,
        borderCurve: 'continuous',
        padding: 16,
        ...style,
      }}
    >
      {children}
    </View>
  );
}
