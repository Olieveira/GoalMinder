import type { Habit, Task } from '../../data/schema';
import { markFromHome, marksDirectly, toggleFromHabits, updateTask } from '../marking';

const NOW = new Date(2026, 10, 26, 9);

const daily: Task = {
  id: 't',
  title: 'Ler',
  repeat: 'daily',
  done: false,
  history: [],
  createdAt: '2026-11-25',
};

describe('marcacao pela Home', () => {
  it('inverte done e acrescenta a data', () => {
    expect(markFromHome(daily, '2026-11-25')).toEqual({
      ...daily,
      done: true,
      history: ['2026-11-25'],
    });
  });

  it('nunca desmarca: a mesma data entra de novo e done volta a false', () => {
    const once = markFromHome(daily, '2026-11-25');
    const twice = markFromHome(once, '2026-11-25');
    expect(twice.history).toEqual(['2026-11-25', '2026-11-25']);
    expect(twice.done).toBe(false);
  });

  it('marca done mesmo com outras ocorrencias em aberto', () => {
    expect(markFromHome(daily, '2026-11-26').done).toBe(true);
  });
});

describe('marcacao pela aba Habitos', () => {
  it('acrescenta a data e so marca done com todas as ocorrencias feitas', () => {
    const first = toggleFromHabits(daily, '2026-11-25', NOW);
    expect(first).toEqual({ ...daily, done: false, history: ['2026-11-25'] });

    const second = toggleFromHabits(first, '2026-11-26', NOW);
    expect(second).toEqual({ ...daily, done: true, history: ['2026-11-25', '2026-11-26'] });
  });

  it('desmarca removendo todas as copias da data', () => {
    const task = { ...daily, done: true, history: ['2026-11-25', '2026-11-26', '2026-11-25'] };
    expect(toggleFromHabits(task, '2026-11-25', NOW)).toEqual({
      ...daily,
      done: false,
      history: ['2026-11-26'],
    });
  });

  it('so a repeticao desligada marca direto; "Nenhum" abre a lista de datas', () => {
    expect(marksDirectly('off')).toBe(true);
    expect(marksDirectly('none')).toBe(false);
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
