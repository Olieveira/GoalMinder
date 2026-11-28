import type { Habit, Task } from '../../data/schema';
import { marksDirectly, toggleMark, updateTask } from '../marking';

const daily: Task = {
  id: 't',
  title: 'Ler',
  repeat: 'daily',
  history: [],
  createdAt: '2026-11-25',
  startsOn: '2026-11-25',
  skippedUntil: null,
};

describe('marcacao (Home e aba Habitos)', () => {
  it('marca a data mantendo o historico em ordem', () => {
    const first = toggleMark(daily, '2026-11-26');
    expect(first).toEqual({ ...daily, history: ['2026-11-26'] });
    expect(toggleMark(first, '2026-11-25').history).toEqual(['2026-11-25', '2026-11-26']);
  });

  it('marcar de novo a mesma data desmarca em vez de duplicar', () => {
    const once = toggleMark(daily, '2026-11-25');
    expect(toggleMark(once, '2026-11-25')).toEqual({ ...daily, history: [] });
  });

  it('desmarca so a data indicada', () => {
    const task = { ...daily, history: ['2026-11-24', '2026-11-25', '2026-11-26'] };
    expect(toggleMark(task, '2026-11-25').history).toEqual(['2026-11-24', '2026-11-26']);
  });

  it('tarefa unica marca direto; as que repetem abrem a lista de datas', () => {
    expect(marksDirectly('once')).toBe(true);
    expect(marksDirectly('daily')).toBe(false);
  });
});

describe('updateTask', () => {
  it('altera so a tarefa indicada', () => {
    const habits: Habit[] = [
      {
        id: 'h1',
        title: 'A',
        createdAt: '2026-11-01',
        goalIds: [],
        tasks: [daily, { ...daily, id: 'u' }],
      },
      { id: 'h2', title: 'B', createdAt: '2026-11-01', goalIds: [], tasks: [daily] },
    ];
    const result = updateTask(habits, 'h1', 't', (task) => ({ ...task, title: 'X' }));
    expect(result[0].tasks.map((t) => t.title)).toEqual(['X', 'Ler']);
    expect(result[1]).toBe(habits[1]);
  });
});
