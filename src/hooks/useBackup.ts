import { useMemo } from 'react';

import { backupFileName, createBackup, parseBackup, serializeBackup } from '../data/backup';
import type { AppData } from '../data/schema';
import { pickBackupFile, saveBackupFile } from '../services/backupFile';
import { useStore } from './useAppData';

/** Exportar e importar backup em JSON. */
export function useBackup() {
  const store = useStore();

  return useMemo(
    () => ({
      /** Gera o arquivo com os dados atuais e entrega para salvar ou compartilhar. */
      exportBackup: async () => {
        const { data } = store.getState();
        if (!data) throw new Error('Dados ainda não carregados.');
        const now = new Date();
        await saveBackupFile(backupFileName(now), serializeBackup(createBackup(data, now)));
      },

      /** Escolhe e valida um arquivo. `null` se o usuario cancelar. Nao aplica nada. */
      pickBackup: async (): Promise<AppData | null> => {
        const text = await pickBackupFile();
        return text === null ? null : parseBackup(text);
      },

      /** Substitui todas as metas e habitos pelos do backup. */
      applyBackup: (data: AppData) => store.update(() => data),
    }),
    [store],
  );
}
