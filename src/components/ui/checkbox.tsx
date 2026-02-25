import { Pressable, View } from 'react-native';
import { Image } from 'expo-image';
import { colors } from '@/theme/colors';
import { selectionHaptic } from '@/lib/haptics';

interface CheckboxProps {
  checked: boolean;
  onToggle: () => void;
}

export function Checkbox({ checked, onToggle }: CheckboxProps) {
  return (
    <Pressable
      onPress={() => {
        selectionHaptic();
        onToggle();
      }}
      hitSlop={8}
      style={{
        width: 24,
        height: 24,
        borderRadius: 8,
        borderCurve: 'continuous',
        borderWidth: checked ? 0 : 1.5,
        borderColor: colors.gray[300],
        backgroundColor: checked ? colors.success : 'transparent',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {checked && (
        <Image
          source={{ uri: 'sf:checkmark' }}
          style={{ width: 13, height: 13, tintColor: '#FFFFFF' }}
        />
      )}
    </Pressable>
  );
}
