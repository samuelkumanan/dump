import { useState, useCallback, useRef, useEffect } from 'react';
import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from 'expo-speech-recognition';
import { SPEECH_RESTART_INTERVAL_MS, SPEECH_RESTART_DELAY_MS } from './constants';

interface UseSpeechSessionOptions {
  locale: string;
  enabled: boolean;
  onTranscriptUpdate?: (fullText: string) => void;
}

interface UseSpeechSessionReturn {
  isListening: boolean;
  finalizedText: string;
  partialText: string;
  error: string | null;
  start: () => Promise<void>;
  stop: () => void;
}

export function useSpeechSession({
  locale,
  enabled,
  onTranscriptUpdate,
}: UseSpeechSessionOptions): UseSpeechSessionReturn {
  const [isListening, setIsListening] = useState(false);
  const [finalizedText, setFinalizedText] = useState('');
  const [partialText, setPartialText] = useState('');
  const [error, setError] = useState<string | null>(null);

  const finalizedRef = useRef('');
  const shouldRestartRef = useRef(false);
  const restartTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onTranscriptUpdateRef = useRef(onTranscriptUpdate);
  onTranscriptUpdateRef.current = onTranscriptUpdate;

  const startRecognition = useCallback(async () => {
    try {
      const { granted } = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!granted) {
        setError('Spracherkennung nicht erlaubt.');
        return;
      }

      ExpoSpeechRecognitionModule.start({
        lang: locale,
        interimResults: true,
        continuous: true,
        requiresOnDeviceRecognition: true,
        addsPunctuation: true,
      });
    } catch (err) {
      setError('Spracherkennung konnte nicht gestartet werden.');
      console.error('Speech start error:', err);
    }
  }, [locale]);

  const stopRecognition = useCallback(() => {
    shouldRestartRef.current = false;
    if (restartTimerRef.current) {
      clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }
    try {
      ExpoSpeechRecognitionModule.stop();
    } catch {
      // Ignore if not running
    }
  }, []);

  // Handle recognition start
  useSpeechRecognitionEvent('start', () => {
    setIsListening(true);
    shouldRestartRef.current = true;

    // Set auto-restart timer
    if (restartTimerRef.current) clearTimeout(restartTimerRef.current);
    restartTimerRef.current = setTimeout(() => {
      if (shouldRestartRef.current) {
        try {
          ExpoSpeechRecognitionModule.stop();
        } catch {
          // Ignore
        }
      }
    }, SPEECH_RESTART_INTERVAL_MS);
  });

  // Handle results
  useSpeechRecognitionEvent('result', (event) => {
    if (event.isFinal) {
      const newText = event.results[0]?.transcript ?? '';
      if (newText.length > 0) {
        const separator = finalizedRef.current.length > 0 ? ' ' : '';
        finalizedRef.current += separator + newText;
        setFinalizedText(finalizedRef.current);
        setPartialText('');
        onTranscriptUpdateRef.current?.(finalizedRef.current);
      }
    } else {
      const interim = event.results[0]?.transcript ?? '';
      setPartialText(interim);
    }
  });

  // Handle end (for auto-restart)
  useSpeechRecognitionEvent('end', () => {
    setIsListening(false);

    if (shouldRestartRef.current && enabled) {
      setTimeout(() => {
        if (shouldRestartRef.current && enabled) {
          startRecognition();
        }
      }, SPEECH_RESTART_DELAY_MS);
    }
  });

  // Handle errors
  useSpeechRecognitionEvent('error', (event) => {
    const errorCode = event.error;

    if (errorCode === 'no-speech') {
      // User paused, restart silently
      if (shouldRestartRef.current && enabled) {
        setTimeout(() => {
          if (shouldRestartRef.current) startRecognition();
        }, SPEECH_RESTART_DELAY_MS);
      }
      return;
    }

    console.error('Speech error:', errorCode, event.message);
    setError(`Fehler: ${event.message || errorCode}`);
  });

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      shouldRestartRef.current = false;
      if (restartTimerRef.current) clearTimeout(restartTimerRef.current);
      try {
        ExpoSpeechRecognitionModule.stop();
      } catch {
        // Ignore
      }
    };
  }, []);

  const start = useCallback(async () => {
    setError(null);
    finalizedRef.current = '';
    setFinalizedText('');
    setPartialText('');
    await startRecognition();
  }, [startRecognition]);

  const stop = useCallback(() => {
    stopRecognition();
  }, [stopRecognition]);

  return {
    isListening,
    finalizedText,
    partialText,
    error,
    start,
    stop,
  };
}
