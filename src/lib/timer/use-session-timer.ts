import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useSharedValue, withTiming } from 'react-native-reanimated';

interface UseSessionTimerOptions {
  durationSeconds: number;
  onComplete: () => void;
}

export function useSessionTimer({ durationSeconds, onComplete }: UseSessionTimerOptions) {
  const startedAtRef = useRef<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(durationSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const progress = useSharedValue(0);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const start = useCallback(() => {
    startedAtRef.current = Date.now();
    setIsRunning(true);
  }, []);

  const stop = useCallback(() => {
    setIsRunning(false);
    startedAtRef.current = null;
  }, []);

  useEffect(() => {
    if (!isRunning || !startedAtRef.current) return;

    const interval = setInterval(() => {
      const elapsed = (Date.now() - startedAtRef.current!) / 1000;
      const remaining = Math.max(0, durationSeconds - elapsed);
      setTimeLeft(Math.ceil(remaining));
      progress.value = withTiming(1 - remaining / durationSeconds, { duration: 950 });

      if (remaining <= 0) {
        clearInterval(interval);
        setIsRunning(false);
        onCompleteRef.current();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, durationSeconds, progress]);

  const formattedTime = useMemo(() => {
    const m = Math.floor(timeLeft / 60);
    const s = timeLeft % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  }, [timeLeft]);

  return { timeLeft, progress, isRunning, start, stop, formattedTime };
}
