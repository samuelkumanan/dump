import { Text, View } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';
import { ProgressRing } from '@/components/ui/progress-ring';
import { colors, slotColors } from '@/theme/colors';
import type { SessionSlot } from '@/lib/types';

interface TimerDisplayProps {
  formattedTime: string;
  progress: SharedValue<number>;
  slot: SessionSlot;
}

export function TimerDisplay({ formattedTime, progress, slot }: TimerDisplayProps) {
  const ringColor = slotColors[slot];

  return (
    <View style={{ alignItems: 'center', gap: 8 }}>
      <ProgressRing progress={progress} size={220} strokeWidth={10} color={ringColor}>
        <Text
          selectable
          style={{
            fontSize: 48,
            fontWeight: '200',
            fontVariant: ['tabular-nums'],
            color: colors.foreground,
            letterSpacing: 2,
          }}
        >
          {formattedTime}
        </Text>
      </ProgressRing>
    </View>
  );
}
