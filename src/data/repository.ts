import AsyncStorage from '@react-native-async-storage/async-storage';

import { LEGACY_GOALS_KEY, LEGACY_HABITS_KEY } from './legacy';
import { migrateLegacy, upgradeStoredData } from './migrations';
import { STORAGE_KEY, storedDataSchema, type StoredData } from './schema';

/** Subconjunto do AsyncStorage usado pelo repositorio (facilita trocar nos testes). */
export type KeyValueStorage = Pick<typeof AsyncStorage, 'getItem' | 'setItem'>;

export type LoadSource = 'stored' | 'migrated';

export type LoadResult = {
  data: StoredData;
  /** `migrated`: a chave nova nao existia e foi criada agora a partir das antigas. */
  source: LoadSource;
  warnings: string[];
};

/** Falha ao ler ou interpretar o que esta gravado. Nada e regravado quando isso acontece. */
export class StorageReadError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = 'StorageReadError';
  }
}

function parseJson(raw: string | null, key: string): unknown {
  if (raw === null) return null;
  try {
    return JSON.parse(raw);
  } catch (cause) {
    throw new StorageReadError(`Conteudo de ${key} nao e um JSON valido.`, { cause });
  }
}

/** Chave com a copia do conteudo de antes de um upgrade de schema, ex.: `@goalminder:data:v1`. */
export function previousVersionKey(stored: unknown): string {
  const version = (stored as { schemaVersion: number }).schemaVersion;
  return `${STORAGE_KEY}:v${version}`;
}

export type Repository = ReturnType<typeof createRepository>;

/**
 * Unico ponto do app que fala com o AsyncStorage.
 *
 * Tudo fica em uma chave versionada (`STORAGE_KEY`). Na primeira leitura sem
 * essa chave, o conteudo das chaves antigas e migrado e gravado na nova; as
 * antigas nunca sao escritas nem removidas e ficam como backup. Conteudo de
 * uma versao anterior do schema e atualizado na leitura, e o original fica
 * copiado em `previousVersionKey` (so a primeira copia de cada versao).
 */
export function createRepository(
  storage: KeyValueStorage = AsyncStorage,
  now: () => Date = () => new Date(),
) {
  // Gravacoes em fila: uma so comeca depois da anterior terminar, entao a ultima
  // chamada sempre vence, mesmo com varias telas gravando em sequencia.
  let queue: Promise<unknown> = Promise.resolve();

  function enqueue<T>(task: () => Promise<T>): Promise<T> {
    const next = queue.then(task, task);
    queue = next.catch(() => undefined);
    return next;
  }

  async function write(data: StoredData): Promise<StoredData> {
    const valid = storedDataSchema.parse(data);
    await storage.setItem(STORAGE_KEY, JSON.stringify(valid));
    return valid;
  }

  async function load(): Promise<LoadResult> {
    return enqueue(async () => {
      const raw = await storage.getItem(STORAGE_KEY);

      if (raw !== null) {
        const current = parseJson(raw, STORAGE_KEY);
        let result;
        try {
          result = upgradeStoredData(current, now());
        } catch (cause) {
          throw new StorageReadError('Dados gravados em formato desconhecido.', { cause });
        }
        if (result.upgraded) {
          const copyKey = previousVersionKey(current);
          if ((await storage.getItem(copyKey)) === null) await storage.setItem(copyKey, raw);
          await write(result.data);
        }
        return { data: result.data, source: 'stored', warnings: [] };
      }

      const goals = parseJson(await storage.getItem(LEGACY_GOALS_KEY), LEGACY_GOALS_KEY);
      const habits = parseJson(await storage.getItem(LEGACY_HABITS_KEY), LEGACY_HABITS_KEY);
      let migration;
      try {
        migration = migrateLegacy({ goals, habits }, now());
      } catch (cause) {
        throw new StorageReadError('Nao foi possivel migrar os dados antigos.', { cause });
      }
      const data = await write(migration.data);
      return { data, source: 'migrated', warnings: migration.warnings };
    });
  }

  /** Grava o estado completo (valida antes; nada e gravado se for invalido). */
  function save(data: StoredData): Promise<StoredData> {
    return enqueue(() => write(data));
  }

  return { load, save };
}
