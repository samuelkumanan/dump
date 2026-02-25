import { Pressable, Text, type ViewStyle, type TextStyle } from 'react-native';
import type { ReactNode } from 'react';
import { colors } from '@/theme/colors';
import { lightHaptic } from '@/lib/haptics';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive';

interface ButtonProps {
  children: ReactNode;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  style?: ViewStyle;
}

const variantStyles: Record<ButtonVariant, { container: ViewStyle; text: TextStyle }> = {
  primary: {
    container: {
      backgroundColor: colors.primary,
    },
    text: {
      color: colors.primaryForeground,
      fontWeight: '600',
    },
  },
  secondary: {
    container: {
      backgroundColor: colors.lavenderLight,
    },
    text: {
      color: colors.foreground,
      fontWeight: '600',
    },
  },
  ghost: {
    container: {
      backgroundColor: 'transparent',
    },
    text: {
      color: colors.foreground,
      fontWeight: '500',
    },
  },
  destructive: {
    container: {
      backgroundColor: colors.destructive,
    },
    text: {
      color: '#ffffff',
      fontWeight: '600',
    },
  },
};

export function Button({
  children,
  onPress,
  variant = 'primary',
  disabled = false,
  style,
}: ButtonProps) {
  const styles = variantStyles[variant];

  return (
    <Pressable
      onPress={() => {
        lightHaptic();
        onPress();
      }}
      disabled={disabled}
      style={({ pressed }) => ({
        borderRadius: 16,
        borderCurve: 'continuous',
        paddingVertical: 14,
        paddingHorizontal: 24,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
        transform: [{ scale: pressed ? 0.98 : 1 }],
        ...styles.container,
        ...style,
      })}
    >
      {typeof children === 'string' ? (
        <Text style={{ fontSize: 16, ...styles.text }}>{children}</Text>
      ) : (
        children
      )}
    </Pressable>
  );
}
