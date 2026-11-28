import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, renderHook } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { LEGACY_GOALS_KEY, LEGACY_HABITS_KEY } from '../../data/legacy';
import { createRepository } from '../../data/repository';
import { STORAGE_KEY, type StoredData } from '../../data/schema';
import { createStore, type Store } from '../../state/store';
import { useActivities, useLinkedGoals, useTaskOccurrences } from '../useActivities';
import { StoreProvider, useGoals, useHabits, useStoreState } from '../useAppData';
import { useGoalForm } from '../useGoalForm';
import { useHabitActions } from '../useHabitActions';
import { useHabitForm } from '../useHabitForm';

let mockUuid = 0;
jest.mock('expo-crypto', () => ({ randomUUID: () => `uuid-${++mockUuid}` }));

const NOW = new Date(2026, 10, 26, 10);

async function seed() {
  await AsyncStorage.setItem(
    LEGACY_GOALS_KEY,
    JSON.stringify([
      {
        id: 'g1',
        goal: 'Correr',
        time: '1 ano',
        indicators: ['5km'],
        linked: false,
        createdAt: '5/11/2026',
      },
    ]),
  );
  await AsyncStorage.setItem(
    LEGACY_HABITS_KEY,
    JSON.stringify([
      {
        id: 'h1',
        habit: 'Treino',
        createdAt: '5/11/2026',
        linked: ['g1'],
        checklists: [
          { title: 'Alongar', repeat: 'Diário', done: false, historic: [], created: '25/11/2026' },
          { title: 'Tenis', repeat: false, done: false, historic: [], created: '26/11/2026' },
        ],
      },
    ]),
  );
}

async function setup(): Promise<{
  store: Store;
  wrapper: (p: { children: ReactNode }) => ReactNode;
}> {
  const store = createStore(createRepository(AsyncStorage, () => NOW));
  await store.load();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <StoreProvider store={store}>{children}</StoreProvider>
  );
  return { store, wrapper };
}

async function stored(): Promise<StoredData> {
  return JSON.parse((await AsyncStorage.getItem(STORAGE_KEY))!);
}

beforeEach(async () => {
  mockUuid = 0;
  jest.useFakeTimers({ now: NOW, doNotFake: ['nextTick', 'setImmediate', 'queueMicrotask'] });
  await AsyncStorage.clear();
  await seed();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('store e hooks de leitura', () => {
  it('carrega os dados migrados e entrega as listas', async () => {
    const { wrapper } = await setup();
    const { result } = await renderHook(
      () => ({ state: useStoreState(), goals: useGoals(), habits: useHabits() }),
      { wrapper },
    );
    expect(result.current.state.status).toBe('ready');
    expect(result.current.goals.map((g) => g.title)).toEqual(['Correr']);
    expect(result.current.habits[0].tasks).toHaveLength(2);
  });

  it('calcula atividades, ocorrencias e metas vinculadas', async () => {
    const { wrapper } = await setup();
    const { result } = await renderHook(
      () => {
        const habits = useHabits();
        return {
          activities: useActivities(NOW),
          occurrences: useTaskOccurrences('h1', 'h1:0', NOW),
          linked: useLinkedGoals(habits[0]),
        };
      },
      { wrapper },
    );
    expect(result.current.activities.late[0].tasks[0]).toMatchObject({
      date: '2026-11-25',
      olderLate: 0,
    });
    expect(result.current.activities.pending[0].tasks.map((t) => t.title)).toEqual([
      'Alongar',
      'Tenis',
    ]);
    expect(result.current.occurrences).toEqual({
      title: 'Alongar',
      items: [
        { date: '2026-11-25', done: false, skipped: false },
        { date: '2026-11-26', done: false, skipped: false },
      ],
    });
    expect(result.current.linked.map((g) => g.id)).toEqual(['g1']);
  });
});

describe('acoes de habito', () => {
  it('marca e desmarca a data, sem duplicar', async () => {
    const { wrapper } = await setup();
    const { result } = await renderHook(
      () => ({ actions: useHabitActions(), habits: useHabits() }),
      { wrapper },
    );

    await act(() => result.current.actions.toggleMark('h1', 'h1:0', '2026-11-26'));
    await act(() => result.current.actions.toggleMark('h1', 'h1:0', '2026-11-25'));
    expect(result.current.habits[0].tasks[0].history).toEqual(['2026-11-25', '2026-11-26']);
    expect(result.current.habits[0].tasks[0]).not.toHaveProperty('done');
    expect((await stored()).habits[0].tasks[0].history).toEqual(['2026-11-25', '2026-11-26']);

    await act(() => result.current.actions.toggleMark('h1', 'h1:0', '2026-11-25'));
    expect(result.current.habits[0].tasks[0].history).toEqual(['2026-11-26']);
    expect((await stored()).habits[0].tasks[0].history).toEqual(['2026-11-26']);
  });
});

describe('pular atrasadas', () => {
  it('grava skippedUntil e tira a tarefa das atrasadas', async () => {
    const { wrapper } = await setup();
    const { result } = await renderHook(
      () => ({ actions: useHabitActions(), activities: useActivities(NOW) }),
      { wrapper },
    );
    expect(result.current.activities.late).toHaveLength(1);

    await act(() => result.current.actions.skipLate('h1', 'h1:0'));

    expect(result.current.activities.late).toEqual([]);
    expect((await stored()).habits[0].tasks[0].skippedUntil).toBe('2026-11-25');
  });
});

describe('formulario de meta', () => {
  it('cadastra com data de hoje e devolve a mensagem de sucesso', async () => {
    const { wrapper } = await setup();
    const { result } = await renderHook(() => ({ form: useGoalForm(), goals: useGoals() }), {
      wrapper,
    });
    expect(result.current.form.isEdit).toBe(false);
    expect(result.current.form.indicatorCount).toBe(1);

    expect(await result.current.form.submit()).toMatchObject({ ok: false });

    await act(() => {
      result.current.form.setTitle('Ler');
      result.current.form.setDeadline('6 meses');
      result.current.form.setIndicator(1, 'Livro');
    });
    let submitted;
    await act(async () => {
      submitted = await result.current.form.submit();
    });
    expect(submitted).toEqual({
      ok: true,
      message: { title: 'SUCESSO', message: 'Meta cadastrada com sucesso!', type: 'success' },
    });
    expect(result.current.goals[1]).toEqual({
      id: 'uuid-1',
      title: 'Ler',
      deadline: '6 meses',
      indicators: ['Livro'],
      createdAt: '2026-11-26',
    });
  });

  it('edicao de meta sem indicadores mostra um campo, como no cadastro', async () => {
    const { store, wrapper } = await setup();
    await act(() =>
      store.update((data) => ({
        ...data,
        goals: [{ ...data.goals[0], indicators: [] }],
      })),
    );
    const { result } = await renderHook(() => useGoalForm('g1'), { wrapper });
    expect(result.current.indicatorCount).toBe(1);
  });

  it('edita a partir dos valores gravados e exclui desvinculando os habitos', async () => {
    const { wrapper } = await setup();
    const { result } = await renderHook(
      () => ({ form: useGoalForm('g1'), goals: useGoals(), habits: useHabits() }),
      { wrapper },
    );
    expect(result.current.form).toMatchObject({
      isEdit: true,
      notFound: false,
      title: 'Correr',
      deadline: '1 ano',
      indicators: ['5km'],
      indicatorCount: 1,
    });

    await act(() => result.current.form.setTitle('Correr 10km'));
    await act(async () => {
      await result.current.form.submit();
    });
    expect(result.current.goals[0].title).toBe('Correr 10km');

    await act(async () => {
      await result.current.form.remove();
    });
    expect(result.current.goals).toEqual([]);
    expect(result.current.habits[0].goalIds).toEqual([]);
    const data = await stored();
    expect(data.goals).toEqual([]);
    expect(data.habits[0].goalIds).toEqual([]);
  });

  it('indica meta inexistente', async () => {
    const { wrapper } = await setup();
    const { result } = await renderHook(() => useGoalForm('nao-existe'), { wrapper });
    expect(result.current.notFound).toBe(true);
  });
});

describe('formulario de habito', () => {
  it('cadastra com tarefas e vinculos, descartando tarefa sem titulo', async () => {
    const { wrapper } = await setup();
    const { result } = await renderHook(() => ({ form: useHabitForm(), habits: useHabits() }), {
      wrapper,
    });
    expect(result.current.form.links).toEqual([
      { goalId: 'g1', label: 'Correr em 1 ano', linked: false },
    ]);

    await act(() => {
      result.current.form.setTitle('Agua');
      result.current.form.toggleLink('g1');
      result.current.form.addTask();
      result.current.form.addTask();
    });
    await act(() => {
      result.current.form.setTaskTitle(0, 'Beber 2L');
      result.current.form.setTaskRepeat(0, 'daily');
    });
    await act(async () => {
      expect(await result.current.form.submit()).toMatchObject({ ok: true });
    });

    expect(result.current.habits[1]).toEqual({
      id: 'uuid-3',
      title: 'Agua',
      createdAt: '2026-11-26',
      goalIds: ['g1'],
      tasks: [
        {
          id: 'uuid-1',
          title: 'Beber 2L',
          repeat: 'daily',
          history: [],
          createdAt: '2026-11-26',
          startsOn: '2026-11-26',
          skippedUntil: null,
        },
      ],
    });
  });

  it('na edicao recusa tarefa sem titulo com o texto atual', async () => {
    const { wrapper } = await setup();
    const { result } = await renderHook(() => useHabitForm('h1'), { wrapper });
    expect(result.current.links[0].linked).toBe(true);

    await act(() => result.current.setTaskTitle(1, ''));
    let submitted;
    await act(async () => {
      submitted = await result.current.submit();
    });
    expect(submitted).toEqual({
      ok: false,
      message: {
        title: 'OPS!',
        message: 'Preencha os campos para editar um hábito!',
        type: 'warning',
      },
    });
  });
});
