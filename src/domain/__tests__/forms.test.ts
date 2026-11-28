import type { Goal, Habit, Task } from '../../data/schema';
import {
  applyGoalEdit,
  applyHabitEdit,
  createGoal,
  createHabit,
  isGoalInputValid,
  isHabitEditValid,
  isNewHabitInputValid,
  newTask,
} from '../forms';
import {
  REPEAT_OPTIONS,
  formRepeatEnabled,
  formRepeatSelectedLabel,
  habitListHasRepeat,
  habitListRepeatLabel,
  homeRepeatLabel,
} from '../labels';
import { MESSAGES } from '../messages';

describe('formulario de meta', () => {
  it('exige meta e prazo, mas aceita so espacos', () => {
    expect(isGoalInputValid({ title: '', deadline: 'x', indicators: [] })).toBe(false);
    expect(isGoalInputValid({ title: 'x', deadline: '', indicators: [] })).toBe(false);
    expect(isGoalInputValid({ title: ' ', deadline: ' ', indicators: [] })).toBe(true);
  });

  it('cadastro descarta indicador nunca preenchido e mantem o apagado ("")', () => {
    const indicators = [, 'Treino', '', undefined] as (string | undefined)[];
    const goal = createGoal({ title: 'A', deadline: '1 ano', indicators }, 'id1', '2026-11-05');
    expect(goal).toEqual({
      id: 'id1',
      title: 'A',
      deadline: '1 ano',
      indicators: ['Treino', ''],
      createdAt: '2026-11-05',
    });
  });

  it('edicao descarta tambem os indicadores vazios e mantem id e data', () => {
    const goal: Goal = {
      id: 'g',
      title: 'A',
      deadline: 'x',
      indicators: ['', 'a'],
      createdAt: '2026-01-02',
    };
    expect(applyGoalEdit(goal, { title: 'B', deadline: 'y', indicators: ['', 'a', 'b'] })).toEqual({
      id: 'g',
      title: 'B',
      deadline: 'y',
      indicators: ['a', 'b'],
      createdAt: '2026-01-02',
    });
  });
});

describe('formulario de habito', () => {
  const task = (title: string): Task => ({ ...newTask(`t-${title}`, '2026-11-26'), title });

  it('cadastro exige so o nome e descarta tarefas sem titulo', () => {
    const input = { title: 'Leitura', goalIds: ['g1'], tasks: [task('Ler'), task('')] };
    expect(isNewHabitInputValid(input)).toBe(true);
    expect(isNewHabitInputValid({ ...input, title: '' })).toBe(false);
    expect(createHabit(input, 'h', '2026-11-26')).toEqual({
      id: 'h',
      title: 'Leitura',
      createdAt: '2026-11-26',
      goalIds: ['g1'],
      tasks: [task('Ler')],
    });
  });

  it('edicao recusa tarefa sem titulo', () => {
    const input = { title: 'Leitura', goalIds: [], tasks: [task('Ler'), task('')] };
    expect(isHabitEditValid(input)).toBe(false);
    expect(isHabitEditValid({ ...input, tasks: [task('Ler')] })).toBe(true);
    expect(isHabitEditValid({ ...input, title: '' })).toBe(false);
  });

  it('edicao mantem data de criacao e historico de tarefa com repeticao alterada', () => {
    const old: Task = {
      ...task('Ler'),
      repeat: 'daily',
      history: ['2026-11-20'],
      createdAt: '2026-11-01',
    };
    const habit: Habit = {
      id: 'h',
      title: 'A',
      createdAt: '2026-11-01',
      goalIds: ['g'],
      tasks: [old],
    };
    const changed = { ...old, repeat: 'weekly' as const };
    expect(applyHabitEdit(habit, { title: 'B', goalIds: [], tasks: [changed] })).toEqual({
      id: 'h',
      title: 'B',
      createdAt: '2026-11-01',
      goalIds: [],
      tasks: [{ ...old, repeat: 'weekly' }],
    });
  });

  it('tarefa nova comeca sem titulo, desligada e criada hoje', () => {
    expect(newTask('x', '2026-11-26')).toEqual({
      id: 'x',
      title: '',
      repeat: 'off',
      done: false,
      history: [],
      createdAt: '2026-11-26',
    });
  });
});

describe('textos de repeticao por tela', () => {
  it('Home: desligada vira "Único", "Nenhum" continua "Nenhum"', () => {
    expect(homeRepeatLabel('off')).toBe('Único');
    expect(homeRepeatLabel('none')).toBe('Nenhum');
    expect(homeRepeatLabel('daily')).toBe('Diário');
  });

  it('lista de habitos: desligada e "Nenhum" viram "Desativado"', () => {
    expect(habitListRepeatLabel('off')).toBe('Desativado');
    expect(habitListRepeatLabel('none')).toBe('Desativado');
    expect(habitListRepeatLabel('weekly')).toBe('Semanal');
    expect(habitListHasRepeat('none')).toBe(false);
    expect(habitListHasRepeat('monthly')).toBe(true);
  });

  it('formulario: "Nenhum" deixa a chave ligada; desligada mostra "Selecione"', () => {
    expect(formRepeatEnabled('none')).toBe(true);
    expect(formRepeatEnabled('off')).toBe(false);
    expect(formRepeatSelectedLabel('off')).toBe('Selecione');
    expect(formRepeatSelectedLabel('monthly')).toBe('Mensal');
    expect(REPEAT_OPTIONS.map((o) => o.label)).toEqual(['Diário', 'Semanal', 'Mensal', 'Nenhum']);
  });
});

describe('mensagens', () => {
  it('registra os textos atuais, inclusive "meta" no formulario de habito', () => {
    expect(MESSAGES.habitCreateInvalid.message).toBe('Preencha os campos para cadastrar uma meta!');
    expect(MESSAGES.habitEditInvalid.message).toBe('Preencha os campos para editar uma meta!');
    expect(MESSAGES.goalDeleted.type).toBe('confirmation');
  });
});
