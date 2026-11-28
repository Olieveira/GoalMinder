import { z } from 'zod';

import { toIsoDate } from '../domain/dates';
import { StoredFormatError, upgradeStoredData } from './migrations';
import { CURRENT_SCHEMA_VERSION, type AppData, type StoredData } from './schema';

/**
 * Arquivo de backup: os dados do app com a versao do schema, para importar de
 * volta neste ou em outro aparelho (inclusive em versoes futuras do app, que
 * aplicam os upgrades de schema na importacao).
 */

export const BACKUP_APP = 'GoalMinder';
export const BACKUP_KIND = 'goalminder-backup';

export type BackupFile = {
  app: typeof BACKUP_APP;
  kind: typeof BACKUP_KIND;
  schemaVersion: number;
  exportedAt: string;
  goals: StoredData['goals'];
  habits: StoredData['habits'];
};

const envelopeSchema = z.object({
  kind: z.literal(BACKUP_KIND),
  schemaVersion: z.number().int().positive(),
  exportedAt: z.string(),
  goals: z.unknown(),
  habits: z.unknown(),
});

/** Arquivo que nao pode ser importado. A mensagem ja vem pronta para a tela. */
export class BackupFormatError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = 'BackupFormatError';
  }
}

export function createBackup(data: AppData, now: Date): BackupFile {
  return {
    app: BACKUP_APP,
    kind: BACKUP_KIND,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    exportedAt: now.toISOString(),
    goals: data.goals,
    habits: data.habits,
  };
}

export function serializeBackup(backup: BackupFile): string {
  return `${JSON.stringify(backup, null, 2)}\n`;
}

export function backupFileName(now: Date): string {
  return `goalminder-backup-${toIsoDate(now)}.json`;
}

/**
 * Le e valida um arquivo de backup, atualizando versoes anteriores do schema
 * (`now` e o dia da conversao). Nada e aplicado aqui: quem chama decide se
 * substitui os dados atuais.
 */
export function parseBackup(text: string, now: Date = new Date()): AppData {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch (cause) {
    throw new BackupFormatError('O arquivo escolhido não é um JSON válido.', { cause });
  }

  const envelope = envelopeSchema.safeParse(raw);
  if (!envelope.success) {
    throw new BackupFormatError('O arquivo escolhido não é um backup do GoalMinder.', {
      cause: envelope.error,
    });
  }
  if (envelope.data.schemaVersion > CURRENT_SCHEMA_VERSION) {
    throw new BackupFormatError(
      'Este backup foi gerado por uma versão mais nova do app. Atualize o app para importar.',
    );
  }

  try {
    // Reaproveita a validacao e os upgrades do armazenamento.
    const { data } = upgradeStoredData(
      {
        schemaVersion: envelope.data.schemaVersion,
        meta: { createdAt: envelope.data.exportedAt, migratedFromLegacy: false },
        goals: envelope.data.goals,
        habits: envelope.data.habits,
      },
      now,
    );
    return { goals: data.goals, habits: data.habits };
  } catch (cause) {
    if (cause instanceof StoredFormatError) {
      throw new BackupFormatError('O backup tem dados inválidos e não foi importado.', { cause });
    }
    throw cause;
  }
}
