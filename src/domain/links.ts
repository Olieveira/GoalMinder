import type { AppData, Goal, Habit } from '../data/schema';

/** O vinculo meta x habito existe so no habito (`goalIds`). */

/** Metas vinculadas ao habito, na ordem em que as metas foram cadastradas. */
export function linkedGoals(habit: Pick<Habit, 'goalIds'>, goals: Goal[]): Goal[] {
  return goals.filter((goal) => habit.goalIds.includes(goal.id));
}

export function unlinkGoal(habits: Habit[], goalId: string): Habit[] {
  return habits.map((habit) =>
    habit.goalIds.includes(goalId)
      ? { ...habit, goalIds: habit.goalIds.filter((id) => id !== goalId) }
      : habit,
  );
}

export function unlinkAll(habits: Habit[]): Habit[] {
  return habits.map((habit) => ({ ...habit, goalIds: [] }));
}

/** Exclui a meta e tira o vinculo dela dos habitos, na mesma gravacao. */
export function removeGoal(data: AppData, goalId: string): AppData {
  return {
    goals: data.goals.filter((goal) => goal.id !== goalId),
    habits: unlinkGoal(data.habits, goalId),
  };
}

/** Exclui todas as metas e desvincula todos os habitos. */
export function removeAllGoals(data: AppData): AppData {
  return { goals: [], habits: unlinkAll(data.habits) };
}

export type LinkOption = { goalId: string; label: string; linked: boolean };

/** Opcoes de vinculo do formulario de habito ("<meta> em <prazo>"). */
export function linkOptions(goals: Goal[], linkedIds: string[] = []): LinkOption[] {
  return goals.map((goal) => ({
    goalId: goal.id,
    label: `${goal.title} em ${goal.deadline}`,
    linked: linkedIds.includes(goal.id),
  }));
}

export function toggleLinkOption(options: LinkOption[], goalId: string): LinkOption[] {
  return options.map((option) =>
    option.goalId === goalId ? { ...option, linked: !option.linked } : option,
  );
}

export function selectedGoalIds(options: LinkOption[]): string[] {
  return options.filter((option) => option.linked).map((option) => option.goalId);
}
