// ViewModel: all the task logic lives here. Screens only call these functions.
import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createTask } from '../models/Task';
import { useAuth } from '../context/AuthContext';

const TasksContext = createContext(null);

export function TasksProvider({ children }) {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState('');

  const storageKey = user ? `tasks_${user.id}` : null;

  // Load this user's tasks when they log in
  useEffect(() => {
    if (!storageKey) {
      setTasks([]);
      setLoaded(false);
      setError('');
      return;
    }
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(storageKey);
        const parsed = raw ? JSON.parse(raw) : [];
        setTasks(Array.isArray(parsed) ? parsed : []);
        setError('');
      } catch (err) {
        // Corrupted or unreadable data: start empty instead of crashing
        setTasks([]);
        setError('Could not load your tasks. Starting with an empty list.');
      } finally {
        setLoaded(true);
      }
    })();
  }, [storageKey]);

  // Save whenever the tasks change
  useEffect(() => {
    if (!storageKey || !loaded) return;
    (async () => {
      try {
        await AsyncStorage.setItem(storageKey, JSON.stringify(tasks));
      } catch (err) {
        setError('Could not save your tasks. Check your device storage.');
      }
    })();
  }, [tasks, storageKey, loaded]);

  const addTask = (data) => setTasks((prev) => [createTask(data), ...prev]);

  const updateTask = (id, changes) =>
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...changes } : t)));

  const deleteTask = (id) =>
    setTasks((prev) => prev.filter((t) => t.id !== id));

  // Saves the completion time, so the "Last 7 days" chart counts the task on the day it was finished
  const toggleComplete = (id) =>
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const completed = !t.completed;
        return {
          ...t,
          completed,
          completedAt: completed ? new Date().toISOString() : null,
        };
      })
    );

  const getTask = (id) => tasks.find((t) => t.id === id);

  const clearError = () => setError('');

  const pendingTasks = tasks.filter((t) => !t.completed);
  const completedTasks = tasks.filter((t) => t.completed);

  return (
    <TasksContext.Provider
      value={{
        tasks,
        pendingTasks,
        completedTasks,
        addTask,
        updateTask,
        deleteTask,
        toggleComplete,
        getTask,
        error,
        clearError,
      }}
    >
      {children}
    </TasksContext.Provider>
  );
}

export const useTasks = () => useContext(TasksContext);