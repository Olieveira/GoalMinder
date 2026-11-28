import {
  BackupFormatError,
  backupFileName,
  createBackup,
  parseBackup,
  serializeBackup,
} from '../backup';
import type { AppData } from '../schema';

const NOW = new Date(2026, 10, 26, 10, 30);

const data: AppData = {
  goals: [
    {
      id: 'g1',
      title: 'Perder 10kg',
      deadline: '1 ano',
      indicators: ['Treino'],
      createdAt: '2026-11-05',
    },
  ],
  habits: [
    {
      id: 'h1',
      title: 'Leitura',
      createdAt: '2026-11-05',
      goalIds: ['g1'],
      tasks: [
        {
          id: 'h1:0',
          title: 'Ler',
          repeat: 'once',
          history: ['2026-11-05'],
          createdAt: '2026-11-05',
          startsOn: '2026-11-05',
          skippedUntil: null,
        },
      ],
    },
  ],
};

describe('backup', () => {
  it('exporta e importa de volta os mesmos dados', () => {
    const text = serializeBackup(createBackup(data, NOW));
    expect(parseBackup(text)).toEqual(data);
  });

  it('identifica o arquivo com app, tipo, versao e data', () => {
    expect(JSON.parse(serializeBackup(createBackup(data, NOW)))).toMatchObject({
      app: 'GoalMinder',
      kind: 'goalminder-backup',
      schemaVersion: 2,
      exportedAt: NOW.toISOString(),
    });
    expect(backupFileName(NOW)).toBe('goalminder-backup-2026-11-26.json');
  });

  it('recusa arquivo que nao e JSON', () => {
    expect(() => parseBackup('nao e json')).toThrow('não é um JSON válido');
  });

  it('recusa JSON que nao e backup do app (inclusive as chaves antigas)', () => {
    expect(() => parseBackup('{"goals":[],"habits":[]}')).toThrow('não é um backup do GoalMinder');
    expect(() => parseBackup('[]')).toThrow(BackupFormatError);
  });

  it('recusa backup de versao mais nova', () => {
    const file = { ...createBackup(data, NOW), schemaVersion: 3 };
    expect(() => parseBackup(JSON.stringify(file))).toThrow('versão mais nova');
  });

  it('importa backup v1 convertendo para o v2', () => {
    const v1 = {
      app: 'GoalMinder',
      kind: 'goalminder-backup',
      schemaVersion: 1,
      exportedAt: NOW.toISOString(),
      goals: [{ ...data.goals[0], indicators: ['Treino', ''] }],
      habits: [
        {
          ...data.habits[0],
          tasks: [
            { ...data.habits[0].tasks[0], repeat: 'off', done: true },
            { ...data.habits[0].tasks[0], id: 'h1:1', repeat: 'none', done: false },
            { ...data.habits[0].tasks[0], id: 'h1:2', repeat: 'daily', done: false },
          ],
        },
      ],
    };
    const imported = parseBackup(JSON.stringify(v1));
    expect(imported.goals).toEqual(data.goals);
    expect(imported.habits[0].tasks.map((t) => t.repeat)).toEqual(['once', 'once', 'daily']);
    for (const task of imported.habits[0].tasks) expect(task).not.toHaveProperty('done');
  });

  it('recusa backup v1 com dados invalidos', () => {
    const v1 = { ...createBackup(data, NOW), schemaVersion: 1 };
    expect(() => parseBackup(JSON.stringify(v1))).toThrow('dados inválidos');
  });

  it('recusa backup com dados invalidos sem aplicar nada', () => {
    const file = createBackup(data, NOW);
    const broken = { ...file, habits: [{ ...file.habits[0], tasks: [{ id: 'x' }] }] };
    expect(() => parseBackup(JSON.stringify(broken))).toThrow('dados inválidos');
  });
});
