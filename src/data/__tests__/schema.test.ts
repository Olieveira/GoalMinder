import { storedDataV1Schema, type StoredData } from '../schema';

const valid: StoredData = {
  schemaVersion: 1,
  meta: { createdAt: '2026-11-26T12:00:00.000Z', migratedFromLegacy: true },
  goals: [
    {
      id: 'g1',
      title: 'Perder 10kg',
      deadline: '1 ano',
      indicators: ['', 'Treino'],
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
          title: 'Ler 10 paginas',
          repeat: 'off',
          done: false,
          history: ['2026-11-05', '2026-11-05'],
          createdAt: '2026-11-05',
        },
      ],
    },
  ],
};

describe('storedDataV1Schema', () => {
  it('aceita o formato v1 completo', () => {
    expect(storedDataV1Schema.parse(valid)).toEqual(valid);
  });

  it('recusa data fora do formato AAAA-MM-DD', () => {
    const bad = structuredClone(valid);
    bad.goals[0].createdAt = '5/11/2026';
    expect(storedDataV1Schema.safeParse(bad).success).toBe(false);
  });

  it('recusa repeticao desconhecida', () => {
    const bad = structuredClone(valid) as unknown as { habits: { tasks: { repeat: string }[] }[] };
    bad.habits[0].tasks[0].repeat = 'Diário';
    expect(storedDataV1Schema.safeParse(bad).success).toBe(false);
  });

  it('recusa outra versao de schema', () => {
    expect(storedDataV1Schema.safeParse({ ...valid, schemaVersion: 2 }).success).toBe(false);
  });
});
