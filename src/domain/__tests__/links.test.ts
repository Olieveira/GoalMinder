import type { AppData, Goal, Habit } from '../../data/schema';
import {
  linkOptions,
  linkedGoals,
  removeAllGoals,
  removeGoal,
  selectedGoalIds,
  toggleLinkOption,
} from '../links';

const goal = (id: string, title: string): Goal => ({
  id,
  title,
  deadline: '1 ano',
  indicators: [],
  createdAt: '2026-11-05',
});
const habit = (id: string, goalIds: string[]): Habit => ({
  id,
  title: id,
  createdAt: '2026-11-05',
  goalIds,
  tasks: [],
});

const data: AppData = {
  goals: [goal('g1', 'Correr'), goal('g2', 'Ler'), goal('g3', 'Poupar')],
  habits: [habit('h1', ['g3', 'g1']), habit('h2', ['g2']), habit('h3', [])],
};

describe('vinculo meta x habito', () => {
  it('lista as metas vinculadas na ordem do cadastro de metas', () => {
    expect(linkedGoals(data.habits[0], data.goals).map((g) => g.id)).toEqual(['g1', 'g3']);
  });

  it('ignora vinculo com meta que nao existe mais', () => {
    expect(linkedGoals(habit('x', ['sumiu', 'g2']), data.goals).map((g) => g.id)).toEqual(['g2']);
  });

  it('excluir uma meta tira o vinculo dela de todos os habitos', () => {
    const result = removeGoal(data, 'g1');
    expect(result.goals.map((g) => g.id)).toEqual(['g2', 'g3']);
    expect(result.habits.map((h) => h.goalIds)).toEqual([['g3'], ['g2'], []]);
    expect(result.habits[1]).toBe(data.habits[1]);
  });

  it('excluir todas as metas desvincula todos os habitos', () => {
    const result = removeAllGoals(data);
    expect(result.goals).toEqual([]);
    expect(result.habits.map((h) => h.goalIds)).toEqual([[], [], []]);
  });

  it('monta as opcoes do formulario com "<meta> em <prazo>" e alterna o vinculo', () => {
    const options = linkOptions(data.goals, ['g2']);
    expect(options).toEqual([
      { goalId: 'g1', label: 'Correr em 1 ano', linked: false },
      { goalId: 'g2', label: 'Ler em 1 ano', linked: true },
      { goalId: 'g3', label: 'Poupar em 1 ano', linked: false },
    ]);
    const toggled = toggleLinkOption(toggleLinkOption(options, 'g3'), 'g2');
    expect(selectedGoalIds(toggled)).toEqual(['g3']);
  });
});
