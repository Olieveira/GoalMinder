import type { Habit, IsoDate, Repeat, Task } from '../data/schema';

/**
 * Regras de marcacao. Se a tarefa esta em dia nao e gravado: sai do historico
 * (ver `isTaskUpToDate`).
 */

/**
 * Marcacao pela Home: so acrescenta a data ao historico (nunca desmarca; a
 * mesma data pode entrar duas vezes).
 */
export function markFromHome(task: Task, date: IsoDate): Task {
  return { ...task, history: [...task.history, date] };
}

/**
 * Marcacao pela aba Habitos: alterna a data no historico (remove todas as copias
 * se ja estiver).
 */
export function toggleFromHabits(task: Task, date: IsoDate): Task {
  const history = task.history.includes(date)
    ? task.history.filter((item) => item !== date)
    : [...task.history, date];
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
