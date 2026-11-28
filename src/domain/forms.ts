import type { Goal, Habit, IsoDate, Task } from '../data/schema';

/**
 * Regras dos formularios de meta e de habito, como o app antigo aplica hoje.
 * As diferencas entre cadastrar e editar ficam registradas nos testes.
 */

export type GoalInput = {
  title: string;
  deadline: string;
  /** Pode ter posicoes vazias (indicador adicionado e nunca preenchido). */
  indicators: (string | undefined)[];
};

/** Meta e prazo precisam estar preenchidos (espacos contam como preenchido). */
export function isGoalInputValid(input: GoalInput): boolean {
  return input.title !== '' && input.deadline !== '';
}

function definedIndicators(indicators: (string | undefined)[]): string[] {
  // `filter` pula posicoes vazias de arrays esparsos, como o codigo antigo.
  return indicators.filter((item): item is string => item !== undefined);
}

/** Cadastro: descarta so indicador nunca preenchido; indicador apagado ("") fica. */
export function createGoal(input: GoalInput, id: string, today: IsoDate): Goal {
  return {
    id,
    title: input.title,
    deadline: input.deadline,
    indicators: definedIndicators(input.indicators),
    createdAt: today,
  };
}

/** Edicao: descarta tambem os indicadores vazios. Mantem id e data de criacao. */
export function applyGoalEdit(goal: Goal, input: GoalInput): Goal {
  return {
    ...goal,
    title: input.title,
    deadline: input.deadline,
    indicators: definedIndicators(input.indicators).filter((item) => item !== ''),
  };
}

export type HabitInput = {
  title: string;
  goalIds: string[];
  tasks: Task[];
};

/** Cadastro: so o nome do habito e obrigatorio. */
export function isNewHabitInputValid(input: HabitInput): boolean {
  return input.title !== '';
}

/** Edicao: nome obrigatorio e nenhuma tarefa sem titulo. */
export function isHabitEditValid(input: HabitInput): boolean {
  return input.title !== '' && !input.tasks.some((task) => task.title === '');
}

/** Cadastro: tarefas sem titulo sao descartadas. */
export function createHabit(input: HabitInput, id: string, today: IsoDate): Habit {
  return {
    id,
    title: input.title,
    createdAt: today,
    goalIds: input.goalIds,
    tasks: input.tasks.filter((task) => task.title !== ''),
  };
}

/**
 * Tarefa cuja repeticao mudou recomeca no dia da troca: a grade nova vale a
 * partir de hoje e nada antes disso e cobrado. O historico e a data de criacao
 * ficam guardados.
 */
function restartIfRepeatChanged(task: Task, previous: Task | undefined, today: IsoDate): Task {
  if (!previous || previous.repeat === task.repeat) return task;
  return { ...task, startsOn: today, skippedUntil: null };
}

/** Edicao: troca nome, vinculos e tarefas. */
export function applyHabitEdit(habit: Habit, input: HabitInput, today: IsoDate): Habit {
  const previous = new Map(habit.tasks.map((task) => [task.id, task]));
  return {
    ...habit,
    title: input.title,
    goalIds: input.goalIds,
    tasks: input.tasks.map((task) => restartIfRepeatChanged(task, previous.get(task.id), today)),
  };
}

/** Tarefa nova do formulario: sem titulo, unica, criada hoje. */
export function newTask(id: string, today: IsoDate): Task {
  return {
    id,
    title: '',
    repeat: 'once',
    history: [],
    createdAt: today,
    startsOn: today,
    skippedUntil: null,
  };
}
