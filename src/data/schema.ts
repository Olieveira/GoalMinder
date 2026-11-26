import { z } from 'zod';

/**
 * Schema versionado gravado em uma unica chave do AsyncStorage.
 *
 * O v1 representa o formato antigo sem perder informacao e sem mudar regra:
 * `false` e "Nenhum" continuam distintos (`off` e `none`), `done` continua
 * gravado e o historico guarda repeticoes. As correcoes de regra entram em
 * versoes seguintes, cada uma com seu passo em `upgrades`.
 */

export const STORAGE_KEY = '@goalminder:data';
export const CURRENT_SCHEMA_VERSION = 1;

/** Data de calendario sem hora, no formato "AAAA-MM-DD". */
export const isoDateSchema = z.iso.date();
export type IsoDate = z.infer<typeof isoDateSchema>;

/** `off` = repeticao desligada (legado `false`); `none` = "Nenhum" escolhido na lista. */
export const repeatSchema = z.enum(['daily', 'weekly', 'monthly', 'none', 'off']);
export type Repeat = z.infer<typeof repeatSchema>;

export const goalSchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  /** Prazo em texto livre. */
  deadline: z.string(),
  indicators: z.array(z.string()),
  createdAt: isoDateSchema,
});
export type Goal = z.infer<typeof goalSchema>;

export const taskSchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  repeat: repeatSchema,
  /** Flag herdada do formato antigo; mantida ate a correcao da marcacao. */
  done: z.boolean(),
  /** Datas marcadas, na ordem em que foram gravadas. Pode ter repeticoes. */
  history: z.array(isoDateSchema),
  createdAt: isoDateSchema,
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

export const storedDataV1Schema = z.object({
  schemaVersion: z.literal(1),
  meta: z.object({
    /** Data e hora (ISO) em que este armazenamento foi criado. */
    createdAt: z.iso.datetime(),
    migratedFromLegacy: z.boolean(),
  }),
  goals: z.array(goalSchema),
  habits: z.array(habitSchema),
});
export type StoredData = z.infer<typeof storedDataV1Schema>;

/** Conteudo que as telas usam, sem os metadados do armazenamento. */
export type AppData = Pick<StoredData, 'goals' | 'habits'>;
