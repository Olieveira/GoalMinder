import type { Habit, IsoDate, Repeat, Task } from '../data/schema';
import { addDays, addMonths, toIsoDate } from './dates';

/**
 * Regras de recorrencia: quais datas cada tarefa cobra ate hoje e o que a Home
 * mostra como atrasado e pendente.
 */

/** k-esima ocorrencia (a partir de zero) de uma tarefa que repete. */
function nthOccurrence(start: IsoDate, repeat: Exclude<Repeat, 'once'>, k: number): IsoDate {
  switch (repeat) {
    case 'daily':
      return addDays(start, k);
    case 'weekly':
      return addDays(start, 7 * k);
    case 'monthly':
      return addMonths(start, k);
  }
}

/**
 * Datas em que a tarefa deveria ter sido feita ate hoje, contadas em dias de
 * calendario a partir da criacao (sem efeito de horario de verao). Mensal segue
 * o mes civil, no mesmo dia (ou no ultimo dia, em mes mais curto). Tarefa com
 * criacao no futuro ainda nao tem nenhuma.
 */
export function occurrences(task: Pick<Task, 'createdAt' | 'repeat'>, now: Date): IsoDate[] {
  const today = toIsoDate(now);
  if (task.createdAt > today) return [];
  if (task.repeat === 'once') return [task.createdAt];

  const dates: IsoDate[] = [];
  for (let k = 0; ; k++) {
    const date = nthOccurrence(task.createdAt, task.repeat, k);
    if (date > today) return dates;
    dates.push(date);
  }
}

export type Occurrence = { date: IsoDate; done: boolean };

/** Ocorrencias com a indicacao de marcadas, como a lista de datas da aba Habitos. */
export function occurrencesWithStatus(
  task: Pick<Task, 'createdAt' | 'repeat' | 'history'>,
  now: Date,
): Occurrence[] {
  return occurrences(task, now).map((date) => ({ date, done: task.history.includes(date) }));
}

/** Tarefa em dia: todas as ocorrencias ate hoje estao marcadas. */
export function isTaskUpToDate(
  task: Pick<Task, 'createdAt' | 'repeat' | 'history'>,
  now: Date,
): boolean {
  return occurrencesWithStatus(task, now).every((item) => item.done);
}

export type ActivityTask = {
  taskId: string;
  taskIndex: number;
  title: string;
  repeat: Repeat;
  /** Datas nao marcadas, em ordem. */
  dates: IsoDate[];
};

export type ActivityGroup = {
  habitId: string;
  habitTitle: string;
  tasks: ActivityTask[];
};

export type Activities = {
  /** Ocorrencias de dias anteriores a hoje nao marcadas. */
  late: ActivityGroup[];
  /** Ocorrencias de hoje nao marcadas. */
  pending: ActivityGroup[];
};

function pushDate(groups: ActivityGroup[], habit: Habit, task: Task, index: number, date: IsoDate) {
  let group = groups[groups.length - 1];
  if (!group || group.habitId !== habit.id) {
    group = { habitId: habit.id, habitTitle: habit.title, tasks: [] };
    groups.push(group);
  }
  let entry = group.tasks[group.tasks.length - 1];
  if (!entry || entry.taskId !== task.id) {
    entry = {
      taskId: task.id,
      taskIndex: index,
      title: task.title,
      repeat: task.repeat,
      dates: [],
    };
    group.tasks.push(entry);
  }
  entry.dates.push(date);
}

/** Atividades atrasadas e pendentes da Home, agrupadas por habito e por tarefa. */
export function computeActivities(habits: Habit[], now: Date): Activities {
  const today = toIsoDate(now);
  const late: ActivityGroup[] = [];
  const pending: ActivityGroup[] = [];

  for (const habit of habits) {
    habit.tasks.forEach((task, index) => {
      for (const date of occurrences(task, now)) {
        if (task.history.includes(date)) continue;
        pushDate(date === today ? pending : late, habit, task, index, date);
      }
    });
  }
  return { late, pending };
}
