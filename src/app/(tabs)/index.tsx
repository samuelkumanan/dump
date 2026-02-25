import { useCallback, useState } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { Stack, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { SessionCard } from '@/components/session/session-card';
import { colors } from '@/theme/colors';
import { ensureTodaySessions } from '@/db/queries/sessions';
import type { Session } from '@/lib/types';

function getTodayDate(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

export default function TodayScreen() {
  const db = useSQLiteContext();
  const [sessions, setSessions] = useState<Session[]>([]);

  const loadSessions = useCallback(async () => {
    const today = getTodayDate();
    const result = await ensureTodaySessions(db, today);
    setSessions(result);
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      loadSessions();
    }, [loadSessions])
  );

  const todayFormatted = format(new Date(), 'EEEE, d. MMMM', { locale: de });
  const completedCount = sessions.filter((s) => s.status === 'completed').length;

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
          title: 'Heute',
        }}
      />
      <ScrollView
        style={{ backgroundColor: colors.background }}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ padding: 20, gap: 16 }}
      >
        {/* Date + Progress */}
        <View style={{ gap: 8, marginBottom: 4 }}>
          <Text
            style={{
              fontSize: 15,
              color: colors.mutedForeground,
              textTransform: 'capitalize',
              fontWeight: '500',
            }}
          >
            {todayFormatted}
          </Text>

          {/* Progress indicator */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            {[0, 1, 2].map((i) => (
              <View
                key={i}
                style={{
                  flex: 1,
                  height: 4,
                  borderRadius: 2,
                  backgroundColor: i < completedCount ? colors.success : colors.gray[200],
                }}
              />
            ))}
            <Text
              style={{
                fontSize: 13,
                fontWeight: '600',
                color: completedCount === 3 ? colors.success : colors.mutedForeground,
                fontVariant: ['tabular-nums'],
              }}
            >
              {completedCount}/3
            </Text>
          </View>
        </View>

        {/* Session Cards */}
        {sessions.map((session) => (
          <SessionCard key={session.id} session={session} />
        ))}
      </ScrollView>
    </>
  );
}
