import { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, Pressable, ActivityIndicator } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Image } from 'expo-image';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { TaskItem } from '@/components/results/task-item';
import { ThoughtItem } from '@/components/results/thought-item';
import { colors, slotLabels, slotColors } from '@/theme/colors';
import { sortTranscript } from '@/lib/ai/sorter';
import { getSessionById, markSessionSorted } from '@/db/queries/sessions';
import { getTasksForSession, insertTask, toggleTask } from '@/db/queries/tasks';
import { getThoughtsForSession, insertThought } from '@/db/queries/thoughts';
import { getSetting } from '@/db/queries/settings';
import { SETTINGS_KEYS } from '@/lib/constants';
import type { Session, Task, Thought } from '@/lib/types';

export default function ResultsScreen() {
  const { sessionId } = useLocalSearchParams<{ sessionId: string }>();
  const router = useRouter();
  const db = useSQLiteContext();

  const [session, setSession] = useState<Session | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [thoughts, setThoughts] = useState<Thought[]>([]);
  const [isSorting, setIsSorting] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);

  const loadData = useCallback(async () => {
    if (!sessionId) return;
    const s = await getSessionById(db, sessionId);
    setSession(s);
    setTasks(await getTasksForSession(db, sessionId));
    setThoughts(await getThoughtsForSession(db, sessionId));
    return s;
  }, [db, sessionId]);

  useEffect(() => {
    loadData().then(async (s) => {
      if (s && !s.sorted_at && s.transcript.length > 0) {
        setIsSorting(true);
        try {
          const strategy = (await getSetting(db, SETTINGS_KEYS.LLM_STRATEGY)) ?? 'auto';
          const result = await sortTranscript(s.transcript, strategy as 'auto' | 'rules' | 'cloud');

          for (const task of result.tasks) {
            await insertTask(db, sessionId!, task.text, task.priority);
          }
          for (const thought of result.thoughts) {
            await insertThought(db, sessionId!, thought.text, thought.category);
          }

          await markSessionSorted(db, sessionId!, result.method);
          await loadData();
        } catch (err) {
          console.error('Sorting failed:', err);
        } finally {
          setIsSorting(false);
        }
      }
    });
  }, [db, sessionId, loadData]);

  async function handleToggleTask(taskId: string) {
    await toggleTask(db, taskId);
    setTasks(await getTasksForSession(db, sessionId!));
  }

  if (!session) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator />
      </View>
    );
  }

  const slotColor = slotColors[session.slot];

  return (
    <>
      <Stack.Screen
        options={{
          title: `${slotLabels[session.slot]} Dump`,
        }}
      />
      <ScrollView
        style={{ backgroundColor: colors.background }}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ padding: 20, gap: 16, paddingBottom: 40 }}
      >
        {/* Sorting Indicator */}
        {isSorting && (
          <Card variant="lavender" style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <ActivityIndicator color={slotColor} />
            <Text style={{ fontSize: 14, color: colors.foreground + 'AA' }}>
              Sortiere deinen Dump...
            </Text>
          </Card>
        )}

        {/* Method Badge */}
        {session.sort_method && (
          <View style={{ flexDirection: 'row', justifyContent: 'center' }}>
            <View
              style={{
                backgroundColor: colors.muted,
                paddingHorizontal: 14,
                paddingVertical: 6,
                borderRadius: 20,
                borderCurve: 'continuous',
              }}
            >
              <Text style={{ fontSize: 12, fontWeight: '500', color: colors.mutedForeground }}>
                Sortiert via{' '}
                {session.sort_method === 'apple'
                  ? 'Apple Intelligence'
                  : session.sort_method === 'cloud'
                    ? 'Cloud KI'
                    : 'Regelbasiert'}
              </Text>
            </View>
          </View>
        )}

        {/* Tasks Section */}
        {tasks.length > 0 && (
          <Card variant="mint">
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <Image
                source={{ uri: 'sf:checklist' }}
                style={{ width: 18, height: 18, tintColor: colors.success }}
              />
              <Text style={{ fontSize: 17, fontWeight: '700', color: colors.foreground }}>
                Aufgaben ({tasks.length})
              </Text>
            </View>
            {tasks.map((task, i) => (
              <View key={task.id}>
                {i > 0 && <Separator style={{ backgroundColor: colors.mint + '60' }} />}
                <TaskItem task={task} onToggle={() => handleToggleTask(task.id)} />
              </View>
            ))}
          </Card>
        )}

        {/* Thoughts Section */}
        {thoughts.length > 0 && (
          <Card variant="lavender">
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <Image
                source={{ uri: 'sf:bubble.left.and.text.bubble.right' }}
                style={{ width: 18, height: 18, tintColor: colors.lavender }}
              />
              <Text style={{ fontSize: 17, fontWeight: '700', color: colors.foreground }}>
                Gedanken ({thoughts.length})
              </Text>
            </View>
            {thoughts.map((thought, i) => (
              <View key={thought.id}>
                {i > 0 && <Separator style={{ backgroundColor: colors.lavender + '40' }} />}
                <ThoughtItem thought={thought} />
              </View>
            ))}
          </Card>
        )}

        {/* Empty State */}
        {!isSorting && tasks.length === 0 && thoughts.length === 0 && (
          <Card variant="beige" style={{ alignItems: 'center', paddingVertical: 32 }}>
            <Text style={{ fontSize: 15, color: colors.mutedForeground, textAlign: 'center' }}>
              {session.transcript.length === 0
                ? 'Kein Transkript vorhanden.'
                : 'Keine Aufgaben oder Gedanken erkannt.'}
            </Text>
          </Card>
        )}

        {/* Transcript Toggle */}
        {session.transcript.length > 0 && (
          <Pressable onPress={() => setShowTranscript(!showTranscript)}>
            <Card variant="beige">
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text style={{ fontSize: 15, fontWeight: '600', color: colors.foreground }}>
                  Volles Transkript
                </Text>
                <Image
                  source={{ uri: showTranscript ? 'sf:chevron.up' : 'sf:chevron.down' }}
                  style={{ width: 14, height: 14, tintColor: colors.mutedForeground }}
                />
              </View>
              {showTranscript && (
                <Text
                  selectable
                  style={{
                    marginTop: 12,
                    fontSize: 14,
                    lineHeight: 22,
                    color: colors.foreground,
                  }}
                >
                  {session.transcript}
                </Text>
              )}
            </Card>
          </Pressable>
        )}

        {/* Done Button */}
        <Button onPress={() => router.back()}>Fertig</Button>
      </ScrollView>
    </>
  );
}
