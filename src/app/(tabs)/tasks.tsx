import { useState, useCallback } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { Stack, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { TaskItem } from '@/components/results/task-item';
import { colors } from '@/theme/colors';
import { getAllTasks, toggleTask } from '@/db/queries/tasks';
import { selectionHaptic } from '@/lib/haptics';
import type { Task } from '@/lib/types';

type Filter = 'all' | 'open' | 'completed';

const filterLabels: Record<Filter, string> = {
  all: 'Alle',
  open: 'Offen',
  completed: 'Erledigt',
};

export default function TasksScreen() {
  const db = useSQLiteContext();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<Filter>('open');

  const loadTasks = useCallback(async () => {
    const result = await getAllTasks(db, filter);
    setTasks(result);
  }, [db, filter]);

  useFocusEffect(
    useCallback(() => {
      loadTasks();
    }, [loadTasks])
  );

  async function handleToggle(taskId: string) {
    await toggleTask(db, taskId);
    loadTasks();
  }

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          headerLargeTitle: true,
          headerTransparent: true,
          headerBlurEffect: 'none',
          headerShadowVisible: false,
          headerLargeTitleShadowVisible: false,
          headerLargeStyle: { backgroundColor: 'transparent' },
          title: 'Aufgaben',
        }}
      />
      <ScrollView
        style={{ backgroundColor: colors.background }}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ padding: 20, gap: 14 }}
      >
        {/* Filter Tabs */}
        <View
          style={{
            flexDirection: 'row',
            gap: 8,
            marginBottom: 4,
          }}
        >
          {(Object.keys(filterLabels) as Filter[]).map((f) => (
            <Pressable
              key={f}
              onPress={() => {
                selectionHaptic();
                setFilter(f);
              }}
              style={{
                paddingHorizontal: 16,
                paddingVertical: 8,
                borderRadius: 20,
                borderCurve: 'continuous',
                backgroundColor: filter === f ? colors.primary : colors.muted,
              }}
            >
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '600',
                  color: filter === f ? colors.primaryForeground : colors.mutedForeground,
                }}
              >
                {filterLabels[f]}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Task List */}
        {tasks.length > 0 ? (
          <Card variant="mint">
            {tasks.map((task, i) => (
              <View key={task.id}>
                {i > 0 && <Separator style={{ backgroundColor: colors.mint + '60' }} />}
                <TaskItem task={task} onToggle={() => handleToggle(task.id)} />
              </View>
            ))}
          </Card>
        ) : (
          <Card variant="beige" style={{ alignItems: 'center', paddingVertical: 48 }}>
            <Text style={{ fontSize: 15, color: colors.mutedForeground, textAlign: 'center' }}>
              {filter === 'open'
                ? 'Keine offenen Aufgaben.'
                : filter === 'completed'
                  ? 'Keine erledigten Aufgaben.'
                  : 'Noch keine Aufgaben. Starte einen Dump!'}
            </Text>
          </Card>
        )}
      </ScrollView>
    </>
  );
}
