import { randomUUID } from 'expo-crypto';
import { useMemo } from 'react';

import type { IsoDate } from '../data/schema';
import { toIsoDate } from '../domain/dates';
import { applyHabitEdit, createHabit, type HabitInput } from '../domain/forms';
import { markFromHome, toggleFromHabits, updateTask } from '../domain/marking';
import { useStore } from './useAppData';

/** Alteracoes de habitos e marcacao de tarefas. */
export function useHabitActions() {
  const store = useStore();

  return useMemo(
    () => ({
      create: (input: HabitInput) =>
        store.update((data) => ({
          ...data,
          habits: [...data.habits, createHabit(input, randomUUID(), toIsoDate(new Date()))],
        })),

      edit: (id: string, input: HabitInput) =>
        store.update((data) => ({
          ...data,
          habits: data.habits.map((habit) =>
            habit.id === id ? applyHabitEdit(habit, input) : habit,
          ),
        })),

      remove: (id: string) =>
        store.update((data) => ({
          ...data,
          habits: data.habits.filter((habit) => habit.id !== id),
        })),

      removeAll: () => store.update((data) => ({ ...data, habits: [] })),

      /** Marcacao pela Home (so acrescenta, ver `markFromHome`). */
      markFromHome: (habitId: string, taskId: string, date: IsoDate) =>
        store.update((data) => ({
          ...data,
          habits: updateTask(data.habits, habitId, taskId, (task) => markFromHome(task, date)),
        })),

      /** Marcacao pela aba Habitos (alterna, ver `toggleFromHabits`). */
      toggleFromHabits: (habitId: string, taskId: string, date: IsoDate) =>
        store.update((data) => ({
          ...data,
          habits: updateTask(data.habits, habitId, taskId, (task) =>
            toggleFromHabits(task, date, new Date()),
          ),
        })),
    }),
    [store],
  );
}
