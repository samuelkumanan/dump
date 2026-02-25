import { View, Text, type ViewStyle } from 'react-native';
import { colors } from '@/theme/colors';

interface BadgeProps {
  label: string;
  color?: string;
  style?: ViewStyle;
}

export function Badge({ label, color = colors.mutedForeground, style }: BadgeProps) {
  return (
    <View
      style={{
        backgroundColor: color + '1A',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        borderCurve: 'continuous',
        ...style,
      }}
    >
      <Text
        style={{
          fontSize: 12,
          fontWeight: '600',
          color,
        }}
      >
        {label}
      </Text>
    </View>
  );
}
