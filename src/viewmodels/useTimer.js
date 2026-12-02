import { useState, useEffect, useRef, useCallback } from 'react';
import { Vibration } from 'react-native';

// Defaults (kept as exports in case another file imports them)
export const STUDY_MINUTES = 25;
export const BREAK_MINUTES = 5;
export const MIN_MINUTES = 1;
export const MAX_MINUTES = 180;

export const clampMinutes = (n) => {
  const v = parseInt(n, 10);
  if (isNaN(v)) return MIN_MINUTES;
  return Math.min(MAX_MINUTES, Math.max(MIN_MINUTES, v));
};

export const formatTime = (sec) => {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

export function useTimer() {
  const [studyMin, setStudyMinRaw] = useState(STUDY_MINUTES);
  const [breakMin, setBreakMinRaw] = useState(BREAK_MINUTES);
  const [mode, setMode] = useState('study'); // 'study' | 'break'
  const [left, setLeft] = useState(STUDY_MINUTES * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [completedSessions, setCompletedSessions] = useState(0);
  const endRef = useRef(0);

  const total = (mode === 'study' ? studyMin : breakMin) * 60;

  // When idle, keep the display in sync with the chosen durations / mode
  useEffect(() => {
    if (!isRunning) setLeft(total);
  }, [mode, studyMin, breakMin]); // eslint-disable-line react-hooks/exhaustive-deps

  // Countdown based on an end timestamp (accurate even if the app lags)
  useEffect(() => {
    if (!isRunning) return undefined;
    const id = setInterval(() => {
      const remaining = Math.max(0, Math.round((endRef.current - Date.now()) / 1000));
      setLeft(remaining);
      if (remaining === 0) {
        clearInterval(id);
        setIsRunning(false);
        Vibration.vibrate([0, 400, 200, 400]);
        if (mode === 'study') setCompletedSessions((c) => c + 1);
        setMode((m) => (m === 'study' ? 'break' : 'study'));
      }
    }, 250);
    return () => clearInterval(id);
  }, [isRunning, mode]);

  const start = useCallback(() => {
    endRef.current = Date.now() + left * 1000;
    setIsRunning(true);
  }, [left]);

  const pause = useCallback(() => setIsRunning(false), []);

  const reset = useCallback(() => {
    setIsRunning(false);
    setLeft(total);
  }, [total]);

  const switchMode = useCallback((m) => {
    setIsRunning(false);
    setMode(m);
  }, []);

  const setStudyMinutes = useCallback((n) => setStudyMinRaw(clampMinutes(n)), []);
  const setBreakMinutes = useCallback((n) => setBreakMinRaw(clampMinutes(n)), []);

  const progress = total > 0 ? 1 - left / total : 0;

  return {
    mode,
    isRunning,
    completedSessions,
    display: formatTime(left),
    progress,
    studyMin,
    breakMin,
    setStudyMinutes,
    setBreakMinutes,
    start,
    pause,
    reset,
    switchMode,
  };
}