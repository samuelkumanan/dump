import { useState, useCallback, useRef, useEffect } from 'react';
import { View, Text, Alert, TextInput, KeyboardAvoidingView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Image } from 'expo-image';
import { useSessionTimer } from '@/lib/timer/use-session-timer';
import { useSpeechSession } from '@/lib/speech/use-speech-session';
import { TimerDisplay } from '@/components/session/timer-display';
import { LiveTranscript } from '@/components/session/live-transcript';
import { Button } from '@/components/ui/button';
import { colors, slotColors, slotLabels, slotCardBgColors } from '@/theme/colors';
import { successHaptic, mediumHaptic } from '@/lib/haptics';
import {
  startSession,
  completeSession,
  updateTranscript,
} from '@/db/queries/sessions';
import { getSetting } from '@/db/queries/settings';
import { SETTINGS_KEYS, DEFAULT_SESSION_DURATION, DEFAULT_LANGUAGE } from '@/lib/constants';
import type { SessionSlot } from '@/lib/types';

export default function SessionScreen() {
  const { slot, sessionId } = useLocalSearchParams<{ slot: SessionSlot; sessionId: string }>();
  const router = useRouter();
  const db = useSQLiteContext();

  const [manualText, setManualText] = useState('');
  const [isStarted, setIsStarted] = useState(false);
  const [duration, setDuration] = useState(DEFAULT_SESSION_DURATION);
  const [locale, setLocale] = useState(DEFAULT_LANGUAGE);
  const transcriptRef = useRef('');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    async function loadSettings() {
      const storedDuration = await getSetting(db, SETTINGS_KEYS.SESSION_DURATION);
      if (storedDuration) setDuration(parseInt(storedDuration, 10));
      const storedLocale = await getSetting(db, SETTINGS_KEYS.LANGUAGE);
      if (storedLocale) setLocale(storedLocale);
    }
    loadSettings();
  }, [db]);

  const handleComplete = useCallback(async () => {
    speech.stop();
    successHaptic();
    const fullTranscript = transcriptRef.current || manualText;
    if (sessionId) {
      await completeSession(db, sessionId, fullTranscript);
      router.replace(`/results/${sessionId}`);
    } else {
      router.back();
    }
  }, [db, sessionId, manualText, router]);

  const { formattedTime, progress, isRunning, start } = useSessionTimer({
    durationSeconds: duration,
    onComplete: handleComplete,
  });

  const speech = useSpeechSession({
    locale,
    enabled: isRunning,
    onTranscriptUpdate: (text) => {
      persistTranscript(text);
    },
  });

  useEffect(() => {
    if (!isStarted && sessionId) {
      setIsStarted(true);
      startSession(db, sessionId);
      start();
      speech.start();
    }
  }, [isStarted, sessionId, db, start]);

  const persistTranscript = useCallback(
    (text: string) => {
      transcriptRef.current = text;
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        if (sessionId) {
          updateTranscript(db, sessionId, text);
        }
      }, 300);
    },
    [db, sessionId]
  );

  useEffect(() => {
    if (speech.finalizedText) {
      persistTranscript(speech.finalizedText);
    }
  }, [speech.finalizedText, persistTranscript]);

  function handleEndEarly() {
    mediumHaptic();
    Alert.alert('Session beenden?', 'Moechtest du die Session jetzt beenden?', [
      { text: 'Weiter', style: 'cancel' },
      {
        text: 'Beenden',
        style: 'destructive',
        onPress: handleComplete,
      },
    ]);
  }

  const slotColor = slotColors[slot as SessionSlot] ?? colors.primary;
  const slotLabel = slotLabels[slot as SessionSlot] ?? 'Session';
  const bgColor = slotCardBgColors[slot as SessionSlot] ?? colors.background;

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: bgColor }} behavior="padding">
      <View style={{ flex: 1, paddingTop: 60, paddingHorizontal: 24, paddingBottom: 24, gap: 20 }}>
        {/* Header */}
        <View style={{ alignItems: 'center', gap: 4 }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              backgroundColor: 'rgba(255,255,255,0.6)',
              paddingHorizontal: 16,
              paddingVertical: 8,
              borderRadius: 20,
              borderCurve: 'continuous',
            }}
          >
            <View
              style={{
                width: 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: slotColor,
              }}
            />
            <Text
              style={{
                fontSize: 14,
                fontWeight: '600',
                color: colors.foreground,
                textTransform: 'uppercase',
                letterSpacing: 1,
              }}
            >
              {slotLabel}
            </Text>
          </View>
        </View>

        {/* Timer */}
        <View style={{ alignItems: 'center' }}>
          <TimerDisplay
            formattedTime={formattedTime}
            progress={progress}
            slot={slot as SessionSlot}
          />
        </View>

        {/* Speech Error */}
        {speech.error && (
          <View
            style={{
              backgroundColor: colors.softPinkLight,
              borderRadius: 12,
              borderCurve: 'continuous',
              padding: 12,
            }}
          >
            <Text style={{ fontSize: 13, color: colors.destructive, textAlign: 'center' }}>
              {speech.error}
            </Text>
          </View>
        )}

        {/* Transcript */}
        <LiveTranscript finalizedText={speech.finalizedText} partialText={speech.partialText} />

        {/* Manual Input Fallback */}
        <TextInput
          style={{
            backgroundColor: 'rgba(255,255,255,0.6)',
            borderRadius: 16,
            borderCurve: 'continuous',
            padding: 14,
            fontSize: 15,
            color: colors.foreground,
            minHeight: 44,
          }}
          placeholder="Oder tippe hier..."
          placeholderTextColor={colors.mutedForeground}
          value={manualText}
          onChangeText={(text) => {
            setManualText(text);
            persistTranscript(speech.finalizedText + text);
          }}
          multiline
        />

        {/* End Early Button */}
        <Button variant="ghost" onPress={handleEndEarly}>
          <Text style={{ fontSize: 15, color: colors.mutedForeground, fontWeight: '500' }}>
            Fertig
          </Text>
        </Button>
      </View>
    </KeyboardAvoidingView>
  );
}
