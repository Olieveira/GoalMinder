import type { Habit, IsoDate, Repeat, Task } from '../data/schema';

/**
 * Regras de marcacao. Se a tarefa esta em dia nao e gravado: sai do historico
 * (ver `isTaskUpToDate`).
 */

/**
 * Marca ou desmarca a data (a mesma regra na Home e na aba Habitos). O
 * historico continua em ordem e sem repeticao.
 */
export function toggleMark(task: Task, date: IsoDate): Task {
  const history = task.history.includes(date)
    ? task.history.filter((item) => item !== date)
    : [...task.history, date].sort();
  return { ...task, history };
}

/** Na aba Habitos, tarefa unica marca direto; as que repetem abrem a lista de datas. */
export function marksDirectly(repeat: Repeat): boolean {
  return repeat === 'once';
}

/** Aplica `change` a uma tarefa de um habito, sem tocar no resto. */
export function updateTask(
  habits: Habit[],
  habitId: string,
  taskId: string,
  change: (task: Task) => Task,
): Habit[] {
  return habits.map((habit) =>
    habit.id !== habitId
      ? habit
      : { ...habit, tasks: habit.tasks.map((task) => (task.id === taskId ? change(task) : task)) },
  );
}
