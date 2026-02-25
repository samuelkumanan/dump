import { View, type ViewStyle } from 'react-native';
import { colors } from '@/theme/colors';

interface SeparatorProps {
  style?: ViewStyle;
}

export function Separator({ style }: SeparatorProps) {
  return (
    <View
      style={{
        height: 1,
        backgroundColor: colors.border,
        marginVertical: 2,
        ...style,
      }}
    />
  );
}
