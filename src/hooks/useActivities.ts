import { useMemo } from 'react';

import type { Habit } from '../data/schema';
import { linkedGoals } from '../domain/links';
import { computeActivities, occurrencesWithStatus } from '../domain/recurrence';
import { useGoals, useHabits } from './useAppData';

/** Atividades atrasadas e pendentes da Home, calculadas para `now`. */
export function useActivities(now: Date) {
  const habits = useHabits();
  return useMemo(() => computeActivities(habits, now), [habits, now]);
}

/** Datas de uma tarefa com a indicacao de marcadas (lista de datas da aba Habitos). */
export function useTaskOccurrences(
  habitId: string | null,
  taskId: string | null,
  now: Date | null,
) {
  const habits = useHabits();
  return useMemo(() => {
    const task = habits.find((h) => h.id === habitId)?.tasks.find((t) => t.id === taskId);
    if (!task || !now) return null;
    return { title: task.title, items: occurrencesWithStatus(task, now) };
  }, [habits, habitId, taskId, now]);
}

/** Metas vinculadas ao habito. */
export function useLinkedGoals(habit: Pick<Habit, 'goalIds'>) {
  const goals = useGoals();
  return useMemo(() => linkedGoals(habit, goals), [habit, goals]);
}
