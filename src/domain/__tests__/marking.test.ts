import type { Habit, Task } from '../../data/schema';
import { markFromHome, marksDirectly, toggleFromHabits, updateTask } from '../marking';

const daily: Task = {
  id: 't',
  title: 'Ler',
  repeat: 'daily',
  history: [],
  createdAt: '2026-11-25',
};

describe('marcacao pela Home', () => {
  it('acrescenta a data ao historico', () => {
    expect(markFromHome(daily, '2026-11-25')).toEqual({ ...daily, history: ['2026-11-25'] });
  });

  it('nunca desmarca: a mesma data entra de novo', () => {
    const twice = markFromHome(markFromHome(daily, '2026-11-25'), '2026-11-25');
    expect(twice.history).toEqual(['2026-11-25', '2026-11-25']);
  });
});

describe('marcacao pela aba Habitos', () => {
  it('acrescenta a data', () => {
    const first = toggleFromHabits(daily, '2026-11-25');
    expect(first).toEqual({ ...daily, history: ['2026-11-25'] });
    expect(toggleFromHabits(first, '2026-11-26').history).toEqual(['2026-11-25', '2026-11-26']);
  });

  it('desmarca removendo todas as copias da data', () => {
    const task = { ...daily, history: ['2026-11-25', '2026-11-26', '2026-11-25'] };
    expect(toggleFromHabits(task, '2026-11-25')).toEqual({ ...daily, history: ['2026-11-26'] });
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
