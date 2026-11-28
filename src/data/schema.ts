import { z } from 'zod';

/**
 * Schema versionado gravado em uma unica chave do AsyncStorage.
 *
 * O v1 representa o formato antigo sem perder informacao e sem mudar regra.
 * O v2 e o formato com as regras corrigidas; o passo v1 -> v2 fica em
 * `migrations.ts`. Os schemas do v1 continuam aqui porque o upgrade (e a
 * importacao de backups antigos) valida a entrada com eles.
 */

export const STORAGE_KEY = '@goalminder:data';
export const CURRENT_SCHEMA_VERSION = 2;

/** Data de calendario sem hora, no formato "AAAA-MM-DD". */
export const isoDateSchema = z.iso.date();
export type IsoDate = z.infer<typeof isoDateSchema>;

const metaSchema = z.object({
  /** Data e hora (ISO) em que este armazenamento foi criado. */
  createdAt: z.iso.datetime(),
  migratedFromLegacy: z.boolean(),
});

export const goalSchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  /** Prazo em texto livre. */
  deadline: z.string(),
  indicators: z.array(z.string()),
  createdAt: isoDateSchema,
});
export type Goal = z.infer<typeof goalSchema>;

// ---------------------------------------------------------------------------
// v1

/** `off` = repeticao desligada (legado `false`); `none` = "Nenhum" escolhido na lista. */
export const repeatV1Schema = z.enum(['daily', 'weekly', 'monthly', 'none', 'off']);
export type RepeatV1 = z.infer<typeof repeatV1Schema>;

export const taskV1Schema = z.object({
  id: z.string().min(1),
  title: z.string(),
  repeat: repeatV1Schema,
  /** Flag herdada do formato antigo. */
  done: z.boolean(),
  /** Datas marcadas, na ordem em que foram gravadas. Pode ter repeticoes. */
  history: z.array(isoDateSchema),
  createdAt: isoDateSchema,
});
export type TaskV1 = z.infer<typeof taskV1Schema>;

export const habitV1Schema = z.object({
  id: z.string().min(1),
  title: z.string(),
  createdAt: isoDateSchema,
  goalIds: z.array(z.string()),
  tasks: z.array(taskV1Schema),
});
export type HabitV1 = z.infer<typeof habitV1Schema>;

export const storedDataV1Schema = z.object({
  schemaVersion: z.literal(1),
  meta: metaSchema,
  goals: z.array(goalSchema),
  habits: z.array(habitV1Schema),
});
export type StoredDataV1 = z.infer<typeof storedDataV1Schema>;

// ---------------------------------------------------------------------------
// v2 (atual)

/** `once` = tarefa unica (no v1 eram `off` e `none`, com regras diferentes). */
export const repeatSchema = z.enum(['daily', 'weekly', 'monthly', 'once']);
export type Repeat = z.infer<typeof repeatSchema>;

/** Lista de datas em ordem crescente e sem repeticao. */
export const dateSetSchema = z
  .array(isoDateSchema)
  .refine((dates) => dates.every((date, i) => i === 0 || dates[i - 1] < date), {
    message: 'Datas fora de ordem ou repetidas.',
  });

export const taskSchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  repeat: repeatSchema,
  /** Datas marcadas como feitas, em ordem e sem repeticao. */
  history: dateSetSchema,
  createdAt: isoDateSchema,
  /**
   * Inicio da grade de ocorrencias: a data de criacao, ou o dia em que a
   * repeticao foi trocada pela ultima vez. Nada antes disso e cobrado.
   */
  startsOn: isoDateSchema,
  /**
   * Ocorrencias nao feitas ate esta data (inclusive) foram dispensadas ("pular")
   * e nao contam como atrasadas. `null` quando nada foi pulado.
   */
  skippedUntil: isoDateSchema.nullable(),
});
export type Task = z.infer<typeof taskSchema>;

export const habitSchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  createdAt: isoDateSchema,
  goalIds: z.array(z.string()),
  tasks: z.array(taskSchema),
});
export type Habit = z.infer<typeof habitSchema>;

export const storedDataSchema = z.object({
  schemaVersion: z.literal(CURRENT_SCHEMA_VERSION),
  meta: metaSchema,
  goals: z.array(goalSchema),
  habits: z.array(habitSchema),
});
export type StoredData = z.infer<typeof storedDataSchema>;

/** Conteudo que as telas usam, sem os metadados do armazenamento. */
export type AppData = Pick<StoredData, 'goals' | 'habits'>;
