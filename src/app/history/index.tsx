import { useState, useCallback } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { Stack, useRouter, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { format, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { colors, slotColors, slotLabels, slotCardColors } from '@/theme/colors';
import { getRecentSessions } from '@/db/queries/sessions';
import type { Session } from '@/lib/types';

export default function HistoryScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const [sessions, setSessions] = useState<Session[]>([]);

  useFocusEffect(
    useCallback(() => {
      getRecentSessions(db, 50).then(setSessions);
    }, [db])
  );

  // Group sessions by date
  const grouped = sessions.reduce<Record<string, Session[]>>((acc, session) => {
    if (!acc[session.date]) acc[session.date] = [];
    acc[session.date].push(session);
    return acc;
  }, {});

  const dates = Object.keys(grouped).sort((a, b) => b.localeCompare(a));

  return (
    <>
      <Stack.Screen options={{ title: 'Verlauf' }} />
      <ScrollView
        style={{ backgroundColor: colors.background }}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ padding: 20, gap: 16 }}
      >
        {dates.length === 0 ? (
          <Card variant="beige" style={{ alignItems: 'center', paddingVertical: 48 }}>
            <Text style={{ fontSize: 15, color: colors.mutedForeground }}>
              Noch kein Verlauf vorhanden.
            </Text>
          </Card>
        ) : (
          dates.map((date) => (
            <View key={date} style={{ gap: 10 }}>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '600',
                  color: colors.mutedForeground,
                  textTransform: 'capitalize',
                  marginLeft: 4,
                }}
              >
                {format(parseISO(date), 'EEEE, d. MMMM', { locale: de })}
              </Text>
              <View style={{ gap: 8 }}>
                {grouped[date].map((session) => (
                  <Pressable
                    key={session.id}
                    onPress={() => router.push(`/results/${session.id}`)}
                    style={({ pressed }) => ({
                      opacity: pressed ? 0.85 : 1,
                      transform: [{ scale: pressed ? 0.98 : 1 }],
                    })}
                  >
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        backgroundColor: slotCardColors[session.slot],
                        borderRadius: 16,
                        borderCurve: 'continuous',
                        padding: 16,
                      }}
                    >
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                        <View
                          style={{
                            width: 10,
                            height: 10,
                            borderRadius: 5,
                            backgroundColor: slotColors[session.slot],
                          }}
                        />
                        <Text style={{ fontSize: 16, fontWeight: '600', color: colors.foreground }}>
                          {slotLabels[session.slot]}
                        </Text>
                      </View>
                      <Badge label="Erledigt" color={colors.success} />
                    </View>
                  </Pressable>
                ))}
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </>
  );
}
