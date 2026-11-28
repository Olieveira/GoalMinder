import {
  storedDataSchema,
  storedDataV1Schema,
  type StoredData,
  type StoredDataV1,
} from '../schema';

const valid: StoredDataV1 = {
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

const validV2: StoredData = {
  ...valid,
  schemaVersion: 2,
  habits: valid.habits.map((habit) => ({
    ...habit,
    tasks: habit.tasks.map(({ done: _done, ...task }) => ({
      ...task,
      repeat: 'once' as const,
      history: ['2026-11-05'],
      startsOn: task.createdAt,
      skippedUntil: null,
    })),
  })),
};

describe('storedDataSchema (v2)', () => {
  it('aceita o formato v2 completo', () => {
    expect(storedDataSchema.parse(validV2)).toEqual(validV2);
  });

  it('nao aceita mais as repeticoes off e none', () => {
    for (const repeat of ['off', 'none']) {
      const bad = structuredClone(validV2) as unknown as {
        habits: { tasks: { repeat: string }[] }[];
      };
      bad.habits[0].tasks[0].repeat = repeat;
      expect(storedDataSchema.safeParse(bad).success).toBe(false);
    }
  });

  it('recusa historico fora de ordem ou com data repetida', () => {
    for (const history of [
      ['2026-11-05', '2026-11-05'],
      ['2026-11-06', '2026-11-05'],
    ]) {
      const bad = structuredClone(validV2);
      bad.habits[0].tasks[0].history = history;
      expect(storedDataSchema.safeParse(bad).success).toBe(false);
    }
  });

  it('recusa o v1', () => {
    expect(storedDataSchema.safeParse(valid).success).toBe(false);
  });
});
