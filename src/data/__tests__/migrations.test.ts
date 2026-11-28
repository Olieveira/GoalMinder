import {
  LegacyFormatError,
  StoredFormatError,
  createEmptyData,
  mapLegacyRepeat,
  migrateLegacy,
  convertMonthlyHistory,
  migrateLegacyToV1,
  upgradeStoredData,
  upgradeV1ToV2,
} from '../migrations';
import { addDays } from '../../domain/dates';
import { isTaskUpToDate } from '../../domain/recurrence';
import type { LegacyGoal, LegacyHabit } from '../legacy';

const NOW = new Date(2026, 10, 26, 10, 30);
const TODAY = '2026-11-26';

// Dados no formato exato que o app antigo gravava.
const legacyGoals: LegacyGoal[] = [
  {
    id: 'g1',
    goal: 'Perder 10kg',
    time: '1 ano',
    indicators: ['Treino Diário', ''],
    linked: false,
    createdAt: '5/11/2026',
  },
  {
    id: 'g2',
    goal: 'Ler 12 livros',
    time: '12 meses',
    indicators: [],
    linked: false,
    createdAt: '15/01/2026',
  },
];

const legacyHabits: LegacyHabit[] = [
  {
    id: 'h1',
    habit: 'Leitura',
    createdAt: '5/11/2026',
    linked: ['g2'],
    checklists: [
      {
        title: 'Ler 10 paginas',
        repeat: 'Diário',
        done: true,
        historic: ['05/11/2026', '06/11/2026', '06/11/2026'],
        created: '05/11/2026',
      },
      { title: 'Comprar livro', repeat: false, done: false, historic: [], created: '05/11/2026' },
      { title: 'Doar livros', repeat: 'Nenhum', done: false, historic: [], created: '07/11/2026' },
      { title: 'Clube', repeat: 'Semanal', done: false, historic: [], created: '01/11/2026' },
      { title: 'Biblioteca', repeat: 'Mensal', done: false, historic: [], created: '01/10/2026' },
    ],
  },
];

describe('migrateLegacyToV1', () => {
  it('converte metas e habitos para o v1 sem perder informacao', () => {
    const { data, warnings } = migrateLegacyToV1({ goals: legacyGoals, habits: legacyHabits }, NOW);

    expect(warnings).toEqual([]);
    expect(data.schemaVersion).toBe(1);
    expect(data.meta).toEqual({ createdAt: NOW.toISOString(), migratedFromLegacy: true });
    expect(data.goals).toEqual([
      {
        id: 'g1',
        title: 'Perder 10kg',
        deadline: '1 ano',
        indicators: ['Treino Diário', ''],
        createdAt: '2026-11-05',
      },
      {
        id: 'g2',
        title: 'Ler 12 livros',
        deadline: '12 meses',
        indicators: [],
        createdAt: '2026-01-15',
      },
    ]);
    expect(data.habits).toHaveLength(1);
    const [habit] = data.habits;
    expect(habit).toMatchObject({
      id: 'h1',
      title: 'Leitura',
      createdAt: '2026-11-05',
      goalIds: ['g2'],
    });
    expect(habit.tasks.map((t) => [t.id, t.title, t.repeat, t.done])).toEqual([
      ['h1:0', 'Ler 10 paginas', 'daily', true],
      ['h1:1', 'Comprar livro', 'off', false],
      ['h1:2', 'Doar livros', 'none', false],
      ['h1:3', 'Clube', 'weekly', false],
      ['h1:4', 'Biblioteca', 'monthly', false],
    ]);
    // a ordem e as repeticoes do historico ficam como estavam
    expect(habit.tasks[0].history).toEqual(['2026-11-05', '2026-11-06', '2026-11-06']);
    expect(habit.tasks[0].createdAt).toBe('2026-11-05');
  });

  it('e deterministica: o mesmo dado antigo gera sempre o mesmo resultado', () => {
    const input = { goals: legacyGoals, habits: legacyHabits };
    expect(migrateLegacyToV1(input, NOW)).toEqual(migrateLegacyToV1(structuredClone(input), NOW));
  });

  it('nao altera o objeto recebido', () => {
    const input = structuredClone({ goals: legacyGoals, habits: legacyHabits });
    migrateLegacyToV1(input, NOW);
    expect(input).toEqual({ goals: legacyGoals, habits: legacyHabits });
  });

  it('trata chave ausente como lista vazia', () => {
    expect(migrateLegacy({ goals: null, habits: null }, NOW).data).toEqual(createEmptyData(NOW));

    const onlyGoals = migrateLegacyToV1({ goals: legacyGoals, habits: null }, NOW).data;
    expect(onlyGoals.goals).toHaveLength(2);
    expect(onlyGoals.habits).toEqual([]);
    expect(onlyGoals.meta.migratedFromLegacy).toBe(true);
  });

  it('le datas com e sem zero a esquerda no dia e no mes', () => {
    const goals = ['5/11/2026', '05/11/2026', '5/1/2026', ' 09/1/2026 '].map((createdAt, i) => ({
      ...legacyGoals[0],
      id: `g${i}`,
      createdAt,
    }));
    const { data } = migrateLegacyToV1({ goals, habits: null }, NOW);
    expect(data.goals.map((g) => g.createdAt)).toEqual([
      '2026-11-05',
      '2026-11-05',
      '2026-01-05',
      '2026-01-09',
    ]);
  });

  it('tolera indicadores ausentes, vazios ou com valor que nao e texto', () => {
    const goals = [
      { id: 'a', goal: 'A', time: 'x', createdAt: '1/01/2026' },
      { id: 'b', goal: 'B', time: 'x', indicators: [], createdAt: '1/01/2026' },
      { id: 'c', goal: 'C', time: 'x', indicators: ['', null, 'ok'], createdAt: '1/01/2026' },
    ];
    const { data } = migrateLegacyToV1({ goals, habits: null }, NOW);
    expect(data.goals.map((g) => g.indicators)).toEqual([[], [], ['', '', 'ok']]);
  });

  it('distingue repeticao desligada (false) de "Nenhum"', () => {
    expect(mapLegacyRepeat(false)).toBe('off');
    expect(mapLegacyRepeat(undefined)).toBe('off');
    expect(mapLegacyRepeat(null)).toBe('off');
    expect(mapLegacyRepeat('')).toBe('off');
    expect(mapLegacyRepeat('Nenhum')).toBe('none');
    expect(mapLegacyRepeat('Quinzenal')).toBe('none');
    expect(mapLegacyRepeat('Diário')).toBe('daily');
    expect(mapLegacyRepeat('Semanal')).toBe('weekly');
    expect(mapLegacyRepeat('Mensal')).toBe('monthly');
  });

  it('tolera habito sem checklists, sem vinculos e tarefa sem historico', () => {
    const habits = [
      { id: 'h', habit: 'Correr', createdAt: '1/02/2026' },
      {
        id: 'k',
        habit: 'Agua',
        createdAt: '1/02/2026',
        linked: 'g1',
        checklists: [{ title: 'Beber', created: '01/02/2026' }],
      },
    ];
    const { data } = migrateLegacyToV1({ goals: null, habits }, NOW);
    expect(data.habits[0]).toEqual({
      id: 'h',
      title: 'Correr',
      createdAt: '2026-02-01',
      goalIds: [],
      tasks: [],
    });
    expect(data.habits[1].goalIds).toEqual([]);
    expect(data.habits[1].tasks[0]).toEqual({
      id: 'k:0',
      title: 'Beber',
      repeat: 'off',
      done: false,
      history: [],
      createdAt: '2026-02-01',
    });
  });

  it('troca datas invalidas por um valor seguro e avisa', () => {
    const goals = [{ ...legacyGoals[0], createdAt: '31/02/2026' }];
    const habits = [
      {
        id: 'h',
        habit: 'X',
        createdAt: 'ontem',
        linked: [],
        checklists: [
          { title: 't', repeat: false, done: false, historic: ['xx', '02/02/2026'], created: '' },
        ],
      },
    ];
    const { data, warnings } = migrateLegacyToV1({ goals, habits }, NOW);
    expect(data.goals[0].createdAt).toBe('2026-11-26');
    expect(data.habits[0].createdAt).toBe('2026-11-26');
    expect(data.habits[0].tasks[0].createdAt).toBe('2026-11-26');
    expect(data.habits[0].tasks[0].history).toEqual(['2026-02-02']);
    expect(warnings).toHaveLength(4);
  });

  it('ignora itens que nao sao objetos e avisa', () => {
    const { data, warnings } = migrateLegacyToV1(
      { goals: [null, 3, legacyGoals[0]], habits: [] },
      NOW,
    );
    expect(data.goals.map((g) => g.id)).toEqual(['g1']);
    expect(warnings).toHaveLength(2);
  });

  it('recusa chave antiga que nao contem uma lista', () => {
    expect(() => migrateLegacyToV1({ goals: { id: 'g1' }, habits: null }, NOW)).toThrow(
      LegacyFormatError,
    );
  });
});

describe('upgradeV1ToV2', () => {
  const v1 = () => migrateLegacyToV1({ goals: legacyGoals, habits: legacyHabits }, NOW).data;

  it('junta repeticao desligada e "Nenhum" em tarefa unica', () => {
    const v2 = upgradeV1ToV2(v1(), TODAY);
    expect(v2.schemaVersion).toBe(2);
    expect(v2.habits[0].tasks.map((t) => t.repeat)).toEqual([
      'daily',
      'once',
      'once',
      'weekly',
      'monthly',
    ]);
  });

  it('comeca a grade (startsOn) na data de criacao', () => {
    const v2 = upgradeV1ToV2(v1(), TODAY);
    for (const task of v2.habits[0].tasks) {
      expect(task.startsOn).toBe(task.createdAt);
      expect(task.skippedUntil).toBeNull();
    }
  });

  it('tira done: se a tarefa esta em dia passa a vir do historico', () => {
    const v2 = upgradeV1ToV2(v1(), TODAY);
    for (const task of v2.habits[0].tasks) expect(task).not.toHaveProperty('done');
  });

  it('deixa o historico em ordem e sem datas repetidas', () => {
    const before = v1();
    before.habits[0].tasks[0].history = ['2026-11-07', '2026-11-05', '2026-11-07', '2026-11-06'];
    expect(upgradeV1ToV2(before, TODAY).habits[0].tasks[0].history).toEqual([
      '2026-11-05',
      '2026-11-06',
      '2026-11-07',
    ]);
  });

  it('converte o historico das tarefas mensais para o mes civil', () => {
    const before = v1();
    const monthly = before.habits[0].tasks[4];
    monthly.createdAt = '2026-01-31';
    monthly.history = ['2026-01-31', '2026-03-02', '2026-05-01'];
    const daily = before.habits[0].tasks[0];
    daily.history = ['2026-03-02', '2026-01-31'];

    const v2 = upgradeV1ToV2(before, '2026-06-10');
    expect(v2.habits[0].tasks[4].history).toEqual(['2026-01-31', '2026-02-28', '2026-04-30']);
    expect(v2.habits[0].tasks[0].history).toEqual(['2026-01-31', '2026-03-02']);
  });

  it('tira os indicadores vazios das metas', () => {
    const before = v1();
    expect(before.goals[0].indicators).toEqual(['Treino Diário', '']);
    expect(upgradeV1ToV2(before, TODAY).goals[0].indicators).toEqual(['Treino Diário']);
  });

  it('mantem metas, vinculos, ids e metadados', () => {
    const before = v1();
    const v2 = upgradeV1ToV2(before, TODAY);
    expect(v2.meta).toEqual(before.meta);
    expect(v2.goals.map((g) => [g.id, g.title, g.deadline, g.createdAt])).toEqual(
      before.goals.map((g) => [g.id, g.title, g.deadline, g.createdAt]),
    );
    expect(v2.habits[0]).toMatchObject({ id: 'h1', title: 'Leitura', goalIds: ['g2'] });
    expect(v2.habits[0].tasks.map((t) => t.id)).toEqual(before.habits[0].tasks.map((t) => t.id));
  });

  it('e deterministico e nao altera o v1 recebido', () => {
    const before = v1();
    const copy = structuredClone(before);
    expect(upgradeV1ToV2(before, TODAY)).toEqual(upgradeV1ToV2(copy, TODAY));
    expect(before).toEqual(copy);
  });
});

describe('convertMonthlyHistory', () => {
  // Grade antiga a partir de 31/01: 31/01, 02/03, 01/04, 01/05, 31/05, 30/06...
  // Grade nova (mes civil):           31/01, 28/02, 31/03, 30/04, 31/05, 30/06...
  it('cada ocorrencia nova herda o estado da antiga mais proxima', () => {
    expect(
      convertMonthlyHistory('2026-01-31', ['2026-01-31', '2026-03-02', '2026-05-01'], '2026-06-10'),
    ).toEqual(['2026-01-31', '2026-02-28', '2026-04-30']);
  });

  it('tarefa toda em dia continua toda em dia, mesmo depois de anos', () => {
    const created = '2023-05-11';
    const today = '2026-11-26';
    const oldGrid: string[] = [];
    for (let j = 0; addDays(created, 30 * j) <= today; j++) oldGrid.push(addDays(created, 30 * j));

    const converted = convertMonthlyHistory(created, oldGrid, today);
    const task = {
      startsOn: created,
      repeat: 'monthly' as const,
      history: converted,
      skippedUntil: null,
    };
    expect(isTaskUpToDate(task, new Date(2026, 10, 26, 12))).toBe(true);
    expect(converted.every((date) => date <= today)).toBe(true);
  });

  it('tarefa abandonada continua sem nada marcado', () => {
    expect(convertMonthlyHistory('2025-01-10', [], '2026-11-26')).toEqual([]);
  });

  it('nao usa ocorrencia antiga que ainda nao venceu', () => {
    // Criada em 10/02/2024. Em 15/02/2027 a ultima antiga vencida e 25/01/2027; a
    // seguinte (24/02/2027) ainda nao venceu. A nova de 10/02/2027 fica mais perto
    // da que nao venceu, mas herda da de 25/01 (marcada).
    const created = '2024-02-10';
    const today = '2027-02-15';
    const oldGrid: string[] = [];
    for (let j = 0; addDays(created, 30 * j) <= today; j++) oldGrid.push(addDays(created, 30 * j));
    expect(oldGrid.at(-1)).toBe('2027-01-25');

    const converted = convertMonthlyHistory(created, oldGrid, today);
    expect(converted.at(-1)).toBe('2027-02-10');
    const task = {
      startsOn: created,
      repeat: 'monthly' as const,
      history: converted,
      skippedUntil: null,
    };
    expect(isTaskUpToDate(task, new Date(2027, 1, 15, 12))).toBe(true);
  });

  it('mantem marcacoes fora da grade antiga e nao marca nada no futuro', () => {
    expect(convertMonthlyHistory('2026-11-01', ['2026-11-01', '2026-11-03'], '2026-11-26')).toEqual(
      ['2026-11-01', '2026-11-03'],
    );
  });
});

describe('migrateLegacy', () => {
  it('leva as chaves antigas ate a versao atual', () => {
    const { data, warnings } = migrateLegacy({ goals: legacyGoals, habits: legacyHabits }, NOW);
    expect(warnings).toEqual([]);
    expect(data).toEqual(
      upgradeV1ToV2(
        migrateLegacyToV1({ goals: legacyGoals, habits: legacyHabits }, NOW).data,
        TODAY,
      ),
    );
  });
});

describe('upgradeStoredData', () => {
  it('atualiza o v1 para o v2', () => {
    const before = migrateLegacyToV1({ goals: legacyGoals, habits: legacyHabits }, NOW).data;
    expect(upgradeStoredData(JSON.parse(JSON.stringify(before)), NOW)).toEqual({
      data: upgradeV1ToV2(before, TODAY),
      upgraded: true,
    });
  });

  it('e idempotente: o v2 passa sem mudanca e sem upgrade', () => {
    const { data } = migrateLegacy({ goals: legacyGoals, habits: legacyHabits }, NOW);
    const once = upgradeStoredData(JSON.parse(JSON.stringify(data)), NOW);
    expect(once).toEqual({ data, upgraded: false });
    expect(upgradeStoredData(once.data, NOW)).toEqual({ data, upgraded: false });
  });

  it('recusa v1 invalido', () => {
    const bad = { ...migrateLegacyToV1({ goals: null, habits: null }, NOW).data, habits: [{}] };
    expect(() => upgradeStoredData(bad, NOW)).toThrow(StoredFormatError);
  });

  it('recusa conteudo sem versao, de versao futura ou invalido', () => {
    expect(() => upgradeStoredData([], NOW)).toThrow(StoredFormatError);
    expect(() => upgradeStoredData({ goals: [] }, NOW)).toThrow(StoredFormatError);
    expect(() => upgradeStoredData({ ...createEmptyData(NOW), schemaVersion: 99 }, NOW)).toThrow(
      /versao mais nova/,
    );
    expect(() => upgradeStoredData({ ...createEmptyData(NOW), goals: [{ id: 1 }] }, NOW)).toThrow(
      StoredFormatError,
    );
  });
});
