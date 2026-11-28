import type { Habit, Task } from '../../data/schema';
import {
  computeActivities,
  isTaskUpToDate,
  occurrences,
  occurrencesWithStatus,
} from '../recurrence';

/** Sem `startsOn` explicito, a grade comeca na data de criacao. */
function task(overrides: Partial<Task>): Task {
  const createdAt = overrides.createdAt ?? '2026-11-20';
  return {
    startsOn: createdAt,
    id: 't',
    title: 'Tarefa',
    repeat: 'daily',
    history: [],
    createdAt: '2026-11-20',
    ...overrides,
  };
}

const NOW = new Date(2026, 10, 26, 15, 45);

describe('occurrences', () => {
  it('diaria: uma por dia da criacao ate hoje', () => {
    expect(occurrences(task({ createdAt: '2026-11-23' }), NOW)).toEqual([
      '2026-11-23',
      '2026-11-24',
      '2026-11-25',
      '2026-11-26',
    ]);
  });

  it('semanal: a cada 7 dias, incluindo a da criacao', () => {
    expect(occurrences(task({ repeat: 'weekly', createdAt: '2026-11-05' }), NOW)).toEqual([
      '2026-11-05',
      '2026-11-12',
      '2026-11-19',
      '2026-11-26',
    ]);
  });

  it('mensal: mes civil, no ultimo dia quando o mes e mais curto', () => {
    const now = new Date(2026, 5, 10);
    expect(occurrences(task({ repeat: 'monthly', createdAt: '2026-01-31' }), now)).toEqual([
      '2026-01-31',
      '2026-02-28',
      '2026-03-31',
      '2026-04-30',
      '2026-05-31',
    ]);
  });

  it('mensal: mesmo dia todo mes, atravessando o ano', () => {
    const now = new Date(2027, 1, 15);
    expect(occurrences(task({ repeat: 'monthly', createdAt: '2026-11-15' }), now)).toEqual([
      '2026-11-15',
      '2026-12-15',
      '2027-01-15',
      '2027-02-15',
    ]);
  });

  it('unica: so a data de criacao, mesmo no passado', () => {
    expect(occurrences(task({ repeat: 'once', createdAt: '2026-01-01' }), NOW)).toEqual([
      '2026-01-01',
    ]);
  });

  it('criada no futuro ainda nao tem ocorrencias', () => {
    expect(occurrences(task({ createdAt: '2026-11-27' }), NOW)).toEqual([]);
    expect(occurrences(task({ repeat: 'once', createdAt: '2026-12-01' }), NOW)).toEqual([]);
  });

  it('diaria desde 2023 gera mais de mil ocorrencias', () => {
    expect(occurrences(task({ createdAt: '2023-05-11' }), NOW)).toHaveLength(1296);
  });
});

describe('occurrencesWithStatus', () => {
  it('marca as datas presentes no historico', () => {
    const t = task({ createdAt: '2026-11-24', history: ['2026-11-25'] });
    expect(occurrencesWithStatus(t, NOW)).toEqual([
      { date: '2026-11-24', done: false },
      { date: '2026-11-25', done: true },
      { date: '2026-11-26', done: false },
    ]);
  });
});

describe('inicio da grade', () => {
  it('conta a partir de startsOn, nao da criacao', () => {
    const t = task({ createdAt: '2026-01-01', startsOn: '2026-11-25' });
    expect(occurrences(t, NOW)).toEqual(['2026-11-25', '2026-11-26']);
  });
});

describe('isTaskUpToDate', () => {
  it('em dia quando todas as ocorrencias ate hoje estao marcadas', () => {
    const t = task({ createdAt: '2026-11-25', history: ['2026-11-25'] });
    expect(isTaskUpToDate(t, NOW)).toBe(false);
    expect(isTaskUpToDate({ ...t, history: ['2026-11-25', '2026-11-26'] }, NOW)).toBe(true);
  });

  it('nao depende de flag gravada: so do historico', () => {
    const once = task({ repeat: 'once', createdAt: '2026-11-20' });
    expect(isTaskUpToDate(once, NOW)).toBe(false);
    expect(isTaskUpToDate({ ...once, history: ['2026-11-20'] }, NOW)).toBe(true);
    expect(isTaskUpToDate(task({ createdAt: '2026-12-01' }), NOW)).toBe(true);
  });
});

describe('computeActivities', () => {
  const habits: Habit[] = [
    {
      id: 'h1',
      title: 'Leitura',
      createdAt: '2026-11-20',
      goalIds: [],
      tasks: [
        task({ id: 'h1:0', title: 'Ler', createdAt: '2026-11-24', history: ['2026-11-25'] }),
        task({ id: 'h1:1', title: 'Comprar', repeat: 'once', createdAt: '2026-11-26' }),
        task({
          id: 'h1:2',
          title: 'Feito',
          repeat: 'once',
          createdAt: '2026-11-01',
          history: ['2026-11-01'],
        }),
      ],
    },
    { id: 'h2', title: 'Vazio', createdAt: '2026-11-20', goalIds: [], tasks: [] },
    {
      id: 'h3',
      title: 'Agua',
      createdAt: '2026-11-20',
      goalIds: [],
      tasks: [task({ id: 'h3:0', title: 'Beber', repeat: 'weekly', createdAt: '2026-11-12' })],
    },
  ];

  it('separa atrasadas e de hoje, agrupando por habito e tarefa', () => {
    expect(computeActivities(habits, NOW)).toEqual({
      late: [
        {
          habitId: 'h1',
          habitTitle: 'Leitura',
          tasks: [
            { taskId: 'h1:0', taskIndex: 0, title: 'Ler', repeat: 'daily', dates: ['2026-11-24'] },
          ],
        },
        {
          habitId: 'h3',
          habitTitle: 'Agua',
          tasks: [
            {
              taskId: 'h3:0',
              taskIndex: 0,
              title: 'Beber',
              repeat: 'weekly',
              dates: ['2026-11-12', '2026-11-19'],
            },
          ],
        },
      ],
      pending: [
        {
          habitId: 'h1',
          habitTitle: 'Leitura',
          tasks: [
            { taskId: 'h1:0', taskIndex: 0, title: 'Ler', repeat: 'daily', dates: ['2026-11-26'] },
            {
              taskId: 'h1:1',
              taskIndex: 1,
              title: 'Comprar',
              repeat: 'once',
              dates: ['2026-11-26'],
            },
          ],
        },
        {
          habitId: 'h3',
          habitTitle: 'Agua',
          tasks: [
            {
              taskId: 'h3:0',
              taskIndex: 0,
              title: 'Beber',
              repeat: 'weekly',
              dates: ['2026-11-26'],
            },
          ],
        },
      ],
    });
  });

  it('nao mostra tarefa criada no futuro', () => {
    const future: Habit[] = [
      { ...habits[1], tasks: [task({ id: 'f', repeat: 'once', createdAt: '2026-12-01' })] },
    ];
    expect(computeActivities(future, NOW)).toEqual({ late: [], pending: [] });
  });

  it('sem nada pendente devolve listas vazias', () => {
    expect(computeActivities([habits[1]], NOW)).toEqual({ late: [], pending: [] });
  });
});
