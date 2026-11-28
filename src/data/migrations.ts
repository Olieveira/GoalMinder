import { parseLegacyDate, toIsoDate } from '../domain/dates';
import {
  CURRENT_SCHEMA_VERSION,
  storedDataSchema,
  storedDataV1Schema,
  type Goal,
  type HabitV1,
  type IsoDate,
  type Repeat,
  type RepeatV1,
  type StoredData,
  type StoredDataV1,
  type Task,
  type TaskV1,
} from './schema';

/** Conteudo das chaves antigas ja convertido de JSON. Chave ausente chega como `null`. */
export type LegacyInput = { goals: unknown; habits: unknown };

export type MigrationResult<T = StoredData> = { data: T; warnings: string[] };

/** Dado antigo com estrutura que nao da para interpretar (por exemplo, um objeto no lugar da lista). */
export class LegacyFormatError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'LegacyFormatError';
  }
}

type RawObject = Record<string, unknown>;

function isObject(value: unknown): value is RawObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asText(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function asList(value: unknown, key: string): unknown[] {
  if (value === null || value === undefined) return [];
  if (!Array.isArray(value)) {
    throw new LegacyFormatError(`A chave antiga de ${key} nao contem uma lista.`);
  }
  return value;
}

function asId(value: unknown, fallback: string): string {
  return typeof value === 'string' && value.length > 0 ? value : fallback;
}

/**
 * Converte o `repeat` antigo. `false`, vazio ou ausente era a repeticao desligada;
 * "Nenhum" (ou qualquer texto fora da lista) era tratado como intervalo zero.
 */
export function mapLegacyRepeat(value: unknown): RepeatV1 {
  switch (value) {
    case 'Diário':
      return 'daily';
    case 'Semanal':
      return 'weekly';
    case 'Mensal':
      return 'monthly';
    case false:
    case '':
    case null:
    case undefined:
      return 'off';
    default:
      return 'none';
  }
}

function migrateGoal(raw: RawObject, index: number, today: IsoDate, warnings: string[]): Goal {
  const id = asId(raw.id, `legacy-goal-${index}`);
  let createdAt = parseLegacyDate(raw.createdAt);
  if (createdAt === null) {
    warnings.push(
      `Meta ${id}: data de criacao invalida (${String(raw.createdAt)}), usando ${today}.`,
    );
    createdAt = today;
  }
  const indicators = Array.isArray(raw.indicators)
    ? raw.indicators.map((indicator) => asText(indicator))
    : [];

  return { id, title: asText(raw.goal), deadline: asText(raw.time), indicators, createdAt };
}

function migrateTask(
  raw: RawObject,
  habitId: string,
  index: number,
  habitCreatedAt: IsoDate,
  warnings: string[],
): TaskV1 {
  // A tarefa antiga nao tinha id (era identificada pela posicao). O id derivado
  // deixa a migracao deterministica: o mesmo dado antigo gera sempre o mesmo v1.
  const id = `${habitId}:${index}`;
  let createdAt = parseLegacyDate(raw.created);
  if (createdAt === null) {
    warnings.push(
      `Tarefa ${id}: data de criacao invalida (${String(raw.created)}), usando ${habitCreatedAt}.`,
    );
    createdAt = habitCreatedAt;
  }

  const history: IsoDate[] = [];
  const historic = Array.isArray(raw.historic) ? raw.historic : [];
  for (const entry of historic) {
    const date = parseLegacyDate(entry);
    if (date === null) {
      // O app antigo comparava texto com texto: uma entrada invalida nunca marcava nada.
      warnings.push(`Tarefa ${id}: data marcada invalida descartada (${String(entry)}).`);
    } else {
      history.push(date);
    }
  }

  return {
    id,
    title: asText(raw.title),
    repeat: mapLegacyRepeat(raw.repeat),
    done: raw.done === true,
    history,
    createdAt,
  };
}

function migrateHabit(raw: RawObject, index: number, today: IsoDate, warnings: string[]): HabitV1 {
  const id = asId(raw.id, `legacy-habit-${index}`);
  let createdAt = parseLegacyDate(raw.createdAt);
  if (createdAt === null) {
    warnings.push(
      `Habito ${id}: data de criacao invalida (${String(raw.createdAt)}), usando ${today}.`,
    );
    createdAt = today;
  }
  const goalIds = Array.isArray(raw.linked)
    ? raw.linked.filter((goalId): goalId is string => typeof goalId === 'string')
    : [];
  const checklists = Array.isArray(raw.checklists) ? raw.checklists : [];
  const tasks = checklists.flatMap((check, i) => {
    if (!isObject(check)) {
      warnings.push(`Habito ${id}: tarefa ${i} ignorada (nao e um objeto).`);
      return [];
    }
    return [migrateTask(check, id, i, createdAt, warnings)];
  });

  return { id, title: asText(raw.habit), createdAt, goalIds, tasks };
}

/** Armazenamento vazio na versao atual. */
export function createEmptyData(now: Date): StoredData {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    meta: { createdAt: now.toISOString(), migratedFromLegacy: false },
    goals: [],
    habits: [],
  };
}

/**
 * Converte o conteudo das chaves antigas para o v1, que representa o formato
 * antigo sem mudar regra. `migrateLegacy` leva o resultado ate a versao atual.
 *
 * Funcao pura e deterministica: recebe a data atual de fora e nao gera ids
 * aleatorios. Tolera chave ausente, campos faltando, `repeat` false ou "Nenhum",
 * indicadores vazios e datas sem zero a esquerda. Itens que nao sao objetos e
 * datas invalidas viram avisos em vez de erro.
 */
export function migrateLegacyToV1(input: LegacyInput, now: Date): MigrationResult<StoredDataV1> {
  const warnings: string[] = [];
  const today = toIsoDate(now);
  const rawGoals = asList(input.goals, 'metas');
  const rawHabits = asList(input.habits, 'habitos');

  const goals = rawGoals.flatMap((raw, i) => {
    if (!isObject(raw)) {
      warnings.push(`Meta ${i} ignorada (nao e um objeto).`);
      return [];
    }
    return [migrateGoal(raw, i, today, warnings)];
  });
  const habits = rawHabits.flatMap((raw, i) => {
    if (!isObject(raw)) {
      warnings.push(`Habito ${i} ignorado (nao e um objeto).`);
      return [];
    }
    return [migrateHabit(raw, i, today, warnings)];
  });

  const hadLegacy =
    (input.goals !== null && input.goals !== undefined) ||
    (input.habits !== null && input.habits !== undefined);

  const data: StoredDataV1 = {
    schemaVersion: 1,
    meta: { createdAt: now.toISOString(), migratedFromLegacy: hadLegacy },
    goals,
    habits,
  };

  return { data: storedDataV1Schema.parse(data), warnings };
}

/** Converte as chaves antigas ate a versao atual do schema (legado -> v1 -> ...). */
export function migrateLegacy(input: LegacyInput, now: Date): MigrationResult {
  const { data, warnings } = migrateLegacyToV1(input, now);
  return { data: upgradeStoredData(data).data, warnings };
}

function upgradeRepeat(repeat: RepeatV1): Repeat {
  return repeat === 'off' || repeat === 'none' ? 'once' : repeat;
}

/** Datas em ordem crescente, sem repeticao. */
export function toDateSet(dates: IsoDate[]): IsoDate[] {
  return [...new Set(dates)].sort();
}

function upgradeTask(task: TaskV1): Task {
  // `done` sai: se a tarefa esta em dia e calculado a partir do historico.
  const { done: _done, ...rest } = task;
  return { ...rest, repeat: upgradeRepeat(task.repeat), history: toDateSet(task.history) };
}

/**
 * Passo v1 -> v2. Funcao pura e deterministica (nao depende da data atual):
 * o mesmo v1 gera sempre o mesmo v2.
 *
 * - `off` e `none` viram `once` (tarefa unica).
 * - `done` sai do schema (passa a ser derivado do historico).
 * - O historico fica em ordem e sem datas repetidas.
 */
export function upgradeV1ToV2(data: StoredDataV1): StoredData {
  return storedDataSchema.parse({
    ...data,
    schemaVersion: 2,
    habits: data.habits.map((habit) => ({ ...habit, tasks: habit.tasks.map(upgradeTask) })),
  });
}

/**
 * Passos de atualizacao entre versoes do schema, indexados pela versao de origem.
 * Cada passo valida a entrada com o schema da sua versao.
 */
const upgrades: Record<number, (data: unknown) => unknown> = {
  1: (data) => upgradeV1ToV2(storedDataV1Schema.parse(data)),
};

export class StoredFormatError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'StoredFormatError';
  }
}

/**
 * Valida o conteudo da chave nova e aplica os upgrades ate a versao atual.
 * Retorna tambem se houve upgrade (o chamador decide se regrava).
 */
export function upgradeStoredData(raw: unknown): { data: StoredData; upgraded: boolean } {
  if (!isObject(raw) || typeof raw.schemaVersion !== 'number') {
    throw new StoredFormatError('Dados gravados sem versao de schema.');
  }
  let current: unknown = raw;
  let version = raw.schemaVersion;
  if (version > CURRENT_SCHEMA_VERSION) {
    throw new StoredFormatError(
      `Dados gravados por uma versao mais nova do app (schema ${version}).`,
    );
  }
  const upgraded = version < CURRENT_SCHEMA_VERSION;
  while (version < CURRENT_SCHEMA_VERSION) {
    const step = upgrades[version];
    if (!step) throw new StoredFormatError(`Sem upgrade a partir do schema ${version}.`);
    try {
      current = step(current);
    } catch (cause) {
      throw new StoredFormatError(`Dados do schema ${version} invalidos: ${String(cause)}`);
    }
    version += 1;
  }
  const parsed = storedDataSchema.safeParse(current);
  if (!parsed.success) {
    throw new StoredFormatError(`Dados gravados invalidos: ${parsed.error.message}`);
  }
  return { data: parsed.data, upgraded };
}
