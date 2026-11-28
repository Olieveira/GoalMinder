import { randomUUID } from 'expo-crypto';
import { useMemo } from 'react';

import type { IsoDate } from '../data/schema';
import { toIsoDate } from '../domain/dates';
import { applyHabitEdit, createHabit, type HabitInput } from '../domain/forms';
import { toggleMark, updateTask } from '../domain/marking';
import { skipLate } from '../domain/recurrence';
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
            habit.id === id ? applyHabitEdit(habit, input, toIsoDate(new Date())) : habit,
          ),
        })),

      remove: (id: string) =>
        store.update((data) => ({
          ...data,
          habits: data.habits.filter((habit) => habit.id !== id),
        })),

      removeAll: () => store.update((data) => ({ ...data, habits: [] })),

      /** Marca ou desmarca a data da tarefa (Home e aba Habitos). */
      toggleMark: (habitId: string, taskId: string, date: IsoDate) =>
        store.update((data) => ({
          ...data,
          habits: updateTask(data.habits, habitId, taskId, (task) => toggleMark(task, date)),
        })),

      /** Pula as atrasadas da tarefa (deixam de aparecer na Home). */
      skipLate: (habitId: string, taskId: string) =>
        store.update((data) => ({
          ...data,
          habits: updateTask(data.habits, habitId, taskId, (task) => skipLate(task, new Date())),
        })),
    }),
    [store],
  );
}
