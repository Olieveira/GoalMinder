import type { Habit, IsoDate, Repeat, Task } from '../data/schema';
import { isoToLocalDate, toIsoDate } from './dates';

/**
 * Regras de recorrencia como o app antigo calcula hoje, inclusive o que esta
 * errado (os testes registram cada caso). Nao "conserte" aqui sem mudar o teste
 * junto: as correcoes ficam para a etapa de regras.
 */

const DAY_MS = 24 * 60 * 60 * 1000;

/** Intervalo em dias. Mensal e 30 dias fixos; `none` e `off` sao zero (tarefa unica). */
export function intervalDays(repeat: Repeat): number {
  switch (repeat) {
    case 'monthly':
      return 30;
    case 'weekly':
      return 7;
    case 'daily':
      return 1;
    default:
      return 0;
  }
}

/** Meia-noite local de hoje, como `now.setHours(0, 0, 0, 0)` no codigo antigo. */
function startOfDay(now: Date): Date {
  const today = new Date(now.getTime());
  today.setHours(0, 0, 0, 0);
  return today;
}

/**
 * Diferenca em dias entre duas datas, arredondada. Usa `Math.abs`: uma data de
 * criacao no futuro conta como se fosse no passado.
 */
export function diffDays(a: Date, b: Date): number {
  return Math.round(Math.abs(a.getTime() - b.getTime()) / DAY_MS);
}

/**
 * Datas em que a tarefa deveria ter sido feita ate hoje.
 *
 * Soma o intervalo em milissegundos (24h por dia) a partir da meia-noite da
 * criacao. Em fuso com horario de verao isso repete ou desloca datas.
 */
export function occurrences(task: Pick<Task, 'createdAt' | 'repeat'>, now: Date): IsoDate[] {
  const interval = intervalDays(task.repeat);
  const created = isoToLocalDate(task.createdAt);
  const count = interval !== 0 ? Math.floor(diffDays(created, startOfDay(now)) / interval) + 1 : 1;

  const dates: IsoDate[] = [];
  for (let j = 0; j < count; j++) {
    dates.push(toIsoDate(new Date(created.getTime() + interval * j * DAY_MS)));
  }
  return dates;
}

export type Occurrence = { date: IsoDate; done: boolean };

/** Ocorrencias com a indicacao de marcadas, como a lista de datas da aba Habitos. */
export function occurrencesWithStatus(
  task: Pick<Task, 'createdAt' | 'repeat' | 'history'>,
  now: Date,
): Occurrence[] {
  return occurrences(task, now).map((date) => ({ date, done: task.history.includes(date) }));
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
  /** Toda ocorrencia nao marcada que nao e de hoje (inclui datas futuras, por causa do `Math.abs`). */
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
  const today = toIsoDate(startOfDay(now));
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
