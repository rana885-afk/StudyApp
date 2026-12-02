import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createSession, DAYS } from '../models/Session';
import { useAuth } from '../context/AuthContext';

const ScheduleContext = createContext(null);

export function ScheduleProvider({ children }) {
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState('');

  const storageKey = user ? `sessions_${user.id}` : null;

  // Load this user's sessions when they log in
  useEffect(() => {
    if (!storageKey) {
      setSessions([]);
      setLoaded(false);
      setError('');
      return;
    }
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(storageKey);
        const parsed = raw ? JSON.parse(raw) : [];
        setSessions(Array.isArray(parsed) ? parsed : []);
        setError('');
      } catch (err) {
        setSessions([]);
        setError('Could not load your study sessions. Starting with an empty schedule.');
      } finally {
        setLoaded(true);
      }
    })();
  }, [storageKey]);

  // Save whenever the sessions change
  useEffect(() => {
    if (!storageKey || !loaded) return;
    (async () => {
      try {
        await AsyncStorage.setItem(storageKey, JSON.stringify(sessions));
      } catch (err) {
        setError('Could not save your study sessions. Check your device storage.');
      }
    })();
  }, [sessions, storageKey, loaded]);

  const addSession = (data) =>
    setSessions((prev) => [...prev, createSession(data)]);

  const updateSession = (id, changes) =>
    setSessions((prev) => prev.map((s) => (s.id === id ? { ...s, ...changes } : s)));

  const deleteSession = (id) =>
    setSessions((prev) => prev.filter((s) => s.id !== id));

  const getSession = (id) => sessions.find((s) => s.id === id);

  const clearError = () => setError('');

  const sessionsForDay = (day) =>
    sessions
      .filter((s) => s.day === day)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));

  return (
    <ScheduleContext.Provider
      value={{
        sessions,
        days: DAYS,
        addSession,
        updateSession,
        deleteSession,
        getSession,
        sessionsForDay,
        error,
        clearError,
      }}
    >
      {children}
    </ScheduleContext.Provider>
  );
}

export const useSchedule = () => useContext(ScheduleContext);