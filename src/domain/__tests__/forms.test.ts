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
  hasRepeat,
  repeatLabel,
  TAB_TITLES,
} from '../labels';
import { occurrences } from '../recurrence';
import { MESSAGES } from '../messages';

describe('formulario de meta', () => {
  it('exige meta e prazo; texto so com espacos conta como vazio', () => {
    expect(isGoalInputValid({ title: '', deadline: 'x', indicators: [] })).toBe(false);
    expect(isGoalInputValid({ title: 'x', deadline: '', indicators: [] })).toBe(false);
    expect(isGoalInputValid({ title: ' ', deadline: 'x', indicators: [] })).toBe(false);
    expect(isGoalInputValid({ title: 'x', deadline: ' \n ', indicators: [] })).toBe(false);
    expect(isGoalInputValid({ title: ' x ', deadline: ' 1 ano', indicators: [] })).toBe(true);
  });

  it('grava meta e prazo sem espacos nas pontas', () => {
    const input = { title: '  Correr ', deadline: ' 1 ano ', indicators: [] };
    expect(createGoal(input, 'g', '2026-11-26')).toMatchObject({
      title: 'Correr',
      deadline: '1 ano',
    });
    const goal: Goal = {
      id: 'g',
      title: 'A',
      deadline: 'x',
      indicators: [],
      createdAt: '2026-01-02',
    };
    expect(applyGoalEdit(goal, input)).toMatchObject({ title: 'Correr', deadline: '1 ano' });
  });

  it('cadastro e edicao descartam do mesmo jeito os indicadores vazios', () => {
    const indicators = [, 'Treino', '', undefined, '   ', ' Dieta '] as (string | undefined)[];
    const goal = createGoal({ title: 'A', deadline: '1 ano', indicators }, 'id1', '2026-11-05');
    expect(goal).toEqual({
      id: 'id1',
      title: 'A',
      deadline: '1 ano',
      indicators: ['Treino', 'Dieta'],
      createdAt: '2026-11-05',
    });
    expect(
      applyGoalEdit({ ...goal, indicators: ['x'] }, { title: 'A', deadline: '1 ano', indicators }),
    ).toEqual(goal);
  });

  it('edicao mantem id e data de criacao', () => {
    const goal: Goal = {
      id: 'g',
      title: 'A',
      deadline: 'x',
      indicators: ['a'],
      createdAt: '2026-01-02',
    };
    expect(applyGoalEdit(goal, { title: 'B', deadline: 'y', indicators: ['a', 'b'] })).toEqual({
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

  it('nome e tarefa so com espacos contam como vazios', () => {
    const input = { title: '   ', goalIds: [], tasks: [task('Ler')] };
    expect(isNewHabitInputValid(input)).toBe(false);
    expect(isHabitEditValid(input)).toBe(false);
    expect(isHabitEditValid({ ...input, title: 'Leitura', tasks: [task('  ')] })).toBe(false);
    const created = createHabit(
      { title: ' Leitura ', goalIds: [], tasks: [task(' Ler '), task('  ')] },
      'h',
      '2026-11-26',
    );
    expect(created.title).toBe('Leitura');
    expect(created.tasks.map((t) => t.title)).toEqual(['Ler']);
  });

  describe('edicao com repeticao alterada', () => {
    const old: Task = {
      ...task('Ler'),
      repeat: 'monthly',
      history: ['2026-10-01', '2026-11-01'],
      createdAt: '2026-10-01',
      startsOn: '2026-10-01',
      skippedUntil: '2026-10-15',
    };
    const habit: Habit = {
      id: 'h',
      title: 'A',
      createdAt: '2026-10-01',
      goalIds: ['g'],
      tasks: [old, { ...task('Outra'), startsOn: '2026-10-01' }],
    };

    it('recomeca a grade no dia da troca e guarda historico e criacao', () => {
      const changed = { ...old, repeat: 'daily' as const };
      const edited = applyHabitEdit(
        habit,
        { title: 'B', goalIds: [], tasks: [changed, habit.tasks[1]] },
        '2026-11-26',
      );
      expect(edited).toEqual({
        id: 'h',
        title: 'B',
        createdAt: '2026-10-01',
        goalIds: [],
        tasks: [
          { ...old, repeat: 'daily', startsOn: '2026-11-26', skippedUntil: null },
          habit.tasks[1],
        ],
      });
    });

    it('marcacoes antigas nao voltam como atrasadas', () => {
      const changed = { ...old, repeat: 'daily' as const };
      const [task0] = applyHabitEdit(
        habit,
        { title: 'A', goalIds: [], tasks: [changed] },
        '2026-11-26',
      ).tasks;
      expect(occurrences(task0, new Date(2026, 10, 26, 12))).toEqual(['2026-11-26']);
    });

    it('sem troca de repeticao a grade continua onde estava', () => {
      const renamed = { ...old, title: 'Ler mais' };
      const edited = applyHabitEdit(
        habit,
        { title: 'A', goalIds: [], tasks: [renamed] },
        '2026-11-26',
      );
      expect(edited.tasks[0]).toEqual(renamed);
    });

    it('tarefa nova na edicao comeca no dia em que foi criada', () => {
      const added = newTask('n', '2026-11-26');
      const edited = applyHabitEdit(
        habit,
        { title: 'A', goalIds: [], tasks: [old, { ...added, repeat: 'weekly' }] },
        '2026-11-30',
      );
      expect(edited.tasks[1].startsOn).toBe('2026-11-26');
    });
  });

  it('tarefa nova comeca sem titulo, desligada e criada hoje', () => {
    expect(newTask('x', '2026-11-26')).toEqual({
      id: 'x',
      title: '',
      repeat: 'once',
      history: [],
      createdAt: '2026-11-26',
      startsOn: '2026-11-26',
      skippedUntil: null,
    });
  });
});

describe('textos de repeticao', () => {
  it('tarefa unica aparece como "Único" em todas as telas', () => {
    expect(repeatLabel('once')).toBe('Único');
    expect(repeatLabel('daily')).toBe('Diário');
    expect(repeatLabel('weekly')).toBe('Semanal');
    expect(hasRepeat('once')).toBe(false);
    expect(hasRepeat('monthly')).toBe(true);
  });

  it('formulario: so repeticao de verdade liga a chave; a lista nao tem "Nenhum"', () => {
    expect(formRepeatEnabled('once')).toBe(false);
    expect(formRepeatEnabled('daily')).toBe(true);
    expect(formRepeatSelectedLabel('once')).toBe('Selecione');
    expect(formRepeatSelectedLabel('monthly')).toBe('Mensal');
    expect(REPEAT_OPTIONS.map((o) => o.label)).toEqual(['Diário', 'Semanal', 'Mensal']);
  });
});

describe('abas', () => {
  it('cada aba tem o proprio titulo', () => {
    expect(TAB_TITLES).toEqual({ index: 'HOME', goals: 'METAS', habits: 'HÁBITOS' });
  });
});

describe('mensagens', () => {
  it('formulario de habito fala em habito', () => {
    expect(MESSAGES.habitCreateInvalid.message).toBe(
      'Preencha os campos para cadastrar um hábito!',
    );
    expect(MESSAGES.habitEditInvalid.message).toBe('Preencha os campos para editar um hábito!');
    expect(MESSAGES.habitDeleteConfirmation.message).toBe(
      'Tem certeza que deseja excluir esse hábito?',
    );
    for (const message of [MESSAGES.habitCreateInvalid, MESSAGES.habitEditInvalid]) {
      expect(message.message).not.toMatch(/meta/i);
    }
  });

  it('toda mensagem tem um tipo que o modal conhece', () => {
    for (const message of Object.values(MESSAGES)) {
      expect(['info', 'warning', 'success']).toContain(message.type);
    }
    expect(MESSAGES.goalDeleted.type).toBe('success');
  });
});
