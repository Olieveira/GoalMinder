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
 * calendario a partir de `startsOn` (sem efeito de horario de verao). Mensal
 * segue o mes civil, no mesmo dia (ou no ultimo dia, em mes mais curto). Tarefa
 * que so comeca no futuro ainda nao tem nenhuma.
 */
export function occurrences(task: Pick<Task, 'startsOn' | 'repeat'>, now: Date): IsoDate[] {
  const today = toIsoDate(now);
  if (task.startsOn > today) return [];
  if (task.repeat === 'once') return [task.startsOn];

  const dates: IsoDate[] = [];
  for (let k = 0; ; k++) {
    const date = nthOccurrence(task.startsOn, task.repeat, k);
    if (date > today) return dates;
    dates.push(date);
  }
}

/** Ocorrencia dispensada: nao feita e ate `skippedUntil` (ver `skipLate`). */
function isSkipped(task: Pick<Task, 'skippedUntil'>, date: IsoDate): boolean {
  return task.skippedUntil !== null && date <= task.skippedUntil;
}

type StatusTask = Pick<Task, 'startsOn' | 'repeat' | 'history' | 'skippedUntil'>;

export type Occurrence = {
  date: IsoDate;
  done: boolean;
  /** Nao feita, mas dispensada com "pular". */
  skipped: boolean;
};

/** Ocorrencias com a indicacao de marcadas e puladas (lista de datas da aba Habitos). */
export function occurrencesWithStatus(task: StatusTask, now: Date): Occurrence[] {
  const history = new Set(task.history);
  return occurrences(task, now).map((date) => {
    const done = history.has(date);
    return { date, done, skipped: !done && isSkipped(task, date) };
  });
}

/** Tarefa em dia: toda ocorrencia ate hoje foi feita ou pulada. */
export function isTaskUpToDate(task: StatusTask, now: Date): boolean {
  return occurrencesWithStatus(task, now).every((item) => item.done || item.skipped);
}

/**
 * Pula as atrasadas: toda ocorrencia anterior a hoje que nao foi feita deixa de
 * contar como atrasada. Elas continuam podendo ser marcadas na lista de datas.
 */
export function skipLate<T extends Pick<Task, 'skippedUntil'>>(task: T, now: Date): T {
  return { ...task, skippedUntil: addDays(toIsoDate(now), -1) };
}

export type ActivityTask = {
  taskId: string;
  taskIndex: number;
  title: string;
  repeat: Repeat;
  /** Data mostrada: a de hoje (pendentes) ou a atrasada mais recente. */
  date: IsoDate;
  /** Atrasadas mais antigas que nao aparecem (so em atrasadas). */
  olderLate: number;
};

export type ActivityGroup = {
  habitId: string;
  habitTitle: string;
  tasks: ActivityTask[];
};

export type Activities = {
  /** Uma entrada por tarefa com atrasadas (nao feitas nem puladas): a mais recente. */
  late: ActivityGroup[];
  /** Ocorrencias de hoje nao marcadas. */
  pending: ActivityGroup[];
};

function pushTask(groups: ActivityGroup[], habit: Habit, entry: ActivityTask) {
  let group = groups[groups.length - 1];
  if (!group || group.habitId !== habit.id) {
    group = { habitId: habit.id, habitTitle: habit.title, tasks: [] };
    groups.push(group);
  }
  group.tasks.push(entry);
}

/** Atividades atrasadas e pendentes da Home, agrupadas por habito e por tarefa. */
export function computeActivities(habits: Habit[], now: Date): Activities {
  const today = toIsoDate(now);
  const late: ActivityGroup[] = [];
  const pending: ActivityGroup[] = [];

  for (const habit of habits) {
    habit.tasks.forEach((task, taskIndex) => {
      const base = { taskId: task.id, taskIndex, title: task.title, repeat: task.repeat };
      const open = occurrencesWithStatus(task, now).filter((item) => !item.done && !item.skipped);
      const lateDates = open.filter((item) => item.date < today);
      if (lateDates.length > 0) {
        pushTask(late, habit, {
          ...base,
          date: lateDates[lateDates.length - 1].date,
          olderLate: lateDates.length - 1,
        });
      }
      if (open.some((item) => item.date === today)) {
        pushTask(pending, habit, { ...base, date: today, olderLate: 0 });
      }
    });
  }
  return { late, pending };
}

/**
 * A Home mostra as boas-vindas so quando nao ha nenhum habito. Com habitos, mas
 * nada atrasado nem pendente, ela mostra as atividades vazias ("Parabens!").
 */
export function homeShowsWelcome(habits: Habit[]): boolean {
  return habits.length === 0;
}
