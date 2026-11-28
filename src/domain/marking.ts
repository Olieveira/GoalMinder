import type { Habit, IsoDate, Repeat, Task } from '../data/schema';
import { occurrencesWithStatus } from './recurrence';

/**
 * Regras de marcacao como o app antigo faz hoje. As duas telas marcam de jeitos
 * diferentes, e isso fica registrado nos testes ate a etapa de correcoes.
 */

/**
 * Marcacao pela Home: inverte `done` e so acrescenta a data ao historico (nunca
 * desmarca; a mesma data pode entrar duas vezes).
 */
export function markFromHome(task: Task, date: IsoDate): Task {
  return { ...task, done: !task.done, history: [...task.history, date] };
}

/**
 * Marcacao pela aba Habitos: alterna a data no historico (remove todas as copias
 * se ja estiver) e recalcula `done` como "todas as ocorrencias ate hoje marcadas".
 */
export function toggleFromHabits(task: Task, date: IsoDate, now: Date): Task {
  const history = task.history.includes(date)
    ? task.history.filter((item) => item !== date)
    : [...task.history, date];
  const done = !occurrencesWithStatus({ ...task, history }, now).some((item) => !item.done);
  return { ...task, done, history };
}

/**
 * Na aba Habitos, so a repeticao desligada marca direto na data de criacao; as
 * outras (inclusive "Nenhum") abrem a lista de datas.
 */
export function marksDirectly(repeat: Repeat): boolean {
  return repeat === 'off';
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
