import { randomUUID } from 'expo-crypto';
import { useMemo } from 'react';

import { toIsoDate } from '../domain/dates';
import { applyGoalEdit, createGoal, type GoalInput } from '../domain/forms';
import { removeAllGoals, removeGoal } from '../domain/links';
import { useStore } from './useAppData';

/** Alteracoes de metas. Cada uma grava tudo de uma vez (meta e vinculos juntos). */
export function useGoalActions() {
  const store = useStore();

  return useMemo(
    () => ({
      create: (input: GoalInput) =>
        store.update((data) => ({
          ...data,
          goals: [...data.goals, createGoal(input, randomUUID(), toIsoDate(new Date()))],
        })),

      edit: (id: string, input: GoalInput) =>
        store.update((data) => ({
          ...data,
          goals: data.goals.map((goal) => (goal.id === id ? applyGoalEdit(goal, input) : goal)),
        })),

      remove: (id: string) => store.update((data) => removeGoal(data, id)),

      removeAll: () => store.update(removeAllGoals),
    }),
    [store],
  );
}
