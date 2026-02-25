import { useState, useCallback } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { Stack, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { colors } from '@/theme/colors';
import { getAllSettings } from '@/db/queries/settings';
import { SETTINGS_KEYS, DEFAULT_SESSION_TIMES, DEFAULT_LANGUAGE } from '@/lib/constants';

function SettingRow({
  label,
  value,
  children,
}: {
  label: string;
  value?: string;
  children?: React.ReactNode;
}) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
      }}
    >
      <Text style={{ fontSize: 16, color: colors.foreground, fontWeight: '500' }}>{label}</Text>
      {children ?? (
        <Text style={{ fontSize: 15, color: colors.mutedForeground }}>{value}</Text>
      )}
    </View>
  );
}

export default function SettingsScreen() {
  const db = useSQLiteContext();
  const [settings, setSettings] = useState<Record<string, string>>({});

  const loadSettings = useCallback(async () => {
    const result = await getAllSettings(db);
    setSettings(result);
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      loadSettings();
    }, [loadSettings])
  );

  const morningTime = settings[SETTINGS_KEYS.MORNING_TIME] ?? DEFAULT_SESSION_TIMES.morning;
  const noonTime = settings[SETTINGS_KEYS.NOON_TIME] ?? DEFAULT_SESSION_TIMES.noon;
  const eveningTime = settings[SETTINGS_KEYS.EVENING_TIME] ?? DEFAULT_SESSION_TIMES.evening;
  const language = settings[SETTINGS_KEYS.LANGUAGE] ?? DEFAULT_LANGUAGE;
  const llmStrategy = settings[SETTINGS_KEYS.LLM_STRATEGY] ?? 'auto';
  const durationSec = parseInt(settings[SETTINGS_KEYS.SESSION_DURATION] ?? '300', 10);
  const durationMin = Math.floor(durationSec / 60);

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
          title: 'Einstellungen',
        }}
      />
      <ScrollView
        style={{ backgroundColor: colors.background }}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ padding: 20, gap: 16, paddingBottom: 40 }}
      >
        {/* Session Times */}
        <Text style={{ fontSize: 13, fontWeight: '600', color: colors.mutedForeground, textTransform: 'uppercase', letterSpacing: 0.5, marginLeft: 4 }}>
          Session-Zeiten
        </Text>
        <Card variant="beige">
          <SettingRow label="Morgens" value={morningTime} />
          <Separator style={{ backgroundColor: colors.beige + '80' }} />
          <SettingRow label="Mittags" value={noonTime} />
          <Separator style={{ backgroundColor: colors.beige + '80' }} />
          <SettingRow label="Abends" value={eveningTime} />
        </Card>

        {/* Session Duration */}
        <Text style={{ fontSize: 13, fontWeight: '600', color: colors.mutedForeground, textTransform: 'uppercase', letterSpacing: 0.5, marginLeft: 4 }}>
          Session
        </Text>
        <Card variant="blue">
          <SettingRow label="Dauer" value={`${durationMin} Minuten`} />
          <Separator style={{ backgroundColor: colors.softBlue + '60' }} />
          <SettingRow label="Sprache" value={language === 'de-DE' ? 'Deutsch' : language} />
        </Card>

        {/* AI Sorting */}
        <Text style={{ fontSize: 13, fontWeight: '600', color: colors.mutedForeground, textTransform: 'uppercase', letterSpacing: 0.5, marginLeft: 4 }}>
          KI-Sortierung
        </Text>
        <Card variant="lavender">
          <SettingRow
            label="Strategie"
            value={
              llmStrategy === 'auto'
                ? 'Automatisch'
                : llmStrategy === 'rules'
                  ? 'Nur Regeln'
                  : 'Cloud (Claude)'
            }
          />
        </Card>

        {/* Info */}
        <View
          style={{
            backgroundColor: colors.muted,
            borderRadius: 16,
            borderCurve: 'continuous',
            padding: 16,
            marginTop: 4,
          }}
        >
          <Text
            style={{
              fontSize: 13,
              color: colors.mutedForeground,
              textAlign: 'center',
              lineHeight: 20,
            }}
          >
            Alle Daten bleiben auf deinem Geraet.{'\n'}
            Kein Account, kein Cloud-Sync.
          </Text>
        </View>
      </ScrollView>
    </>
  );
}
