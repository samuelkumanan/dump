import { View, Text } from 'react-native';
import { Badge } from '@/components/ui/badge';
import { colors } from '@/theme/colors';
import type { Thought } from '@/lib/types';

const categoryLabels: Record<string, string> = {
  idea: 'Idee',
  reflection: 'Reflexion',
  note: 'Notiz',
};

const categoryColors: Record<string, string> = {
  idea: colors.morning,
  reflection: colors.evening,
  note: colors.mutedForeground,
};

interface ThoughtItemProps {
  thought: Thought;
}

export function ThoughtItem({ thought }: ThoughtItemProps) {
  const category = thought.category ?? 'note';

  return (
    <View style={{ paddingVertical: 10, gap: 6 }}>
      <Text
        selectable
        style={{
          fontSize: 15,
          lineHeight: 22,
          color: colors.foreground,
        }}
      >
        {thought.text}
      </Text>
      <Badge
        label={categoryLabels[category] ?? 'Notiz'}
        color={categoryColors[category] ?? colors.mutedForeground}
      />
    </View>
  );
}
