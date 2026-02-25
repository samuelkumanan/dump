import { View, Text } from 'react-native';
import { Checkbox } from '@/components/ui/checkbox';
import { colors } from '@/theme/colors';
import type { Task } from '@/lib/types';

interface TaskItemProps {
  task: Task;
  onToggle: () => void;
}

export function TaskItem({ task, onToggle }: TaskItemProps) {
  const isCompleted = task.completed === 1;

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 12,
        paddingVertical: 10,
      }}
    >
      <Checkbox checked={isCompleted} onToggle={onToggle} />
      <Text
        selectable
        style={{
          flex: 1,
          fontSize: 15,
          lineHeight: 22,
          color: isCompleted ? colors.mutedForeground : colors.foreground,
          textDecorationLine: isCompleted ? 'line-through' : 'none',
        }}
      >
        {task.text}
      </Text>
      {task.priority > 0 && (
        <View
          style={{
            backgroundColor: colors.softPink,
            paddingHorizontal: 8,
            paddingVertical: 3,
            borderRadius: 8,
            borderCurve: 'continuous',
          }}
        >
          <Text style={{ fontSize: 11, fontWeight: '700', color: colors.destructive }}>!</Text>
        </View>
      )}
    </View>
  );
}
