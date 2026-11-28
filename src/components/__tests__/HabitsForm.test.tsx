import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { createRepository } from '../../data/repository';
import { STORAGE_KEY, type StoredData } from '../../data/schema';
import { StoreProvider } from '../../hooks/useAppData';
import { createStore } from '../../state/store';
import HabitsForm from '../HabitsForm';

const NOW = new Date(2026, 10, 26, 10);

function task(id: string, title: string, repeat: 'daily' | 'weekly' | 'monthly') {
  return {
    id,
    title,
    repeat,
    history: [],
    createdAt: '2026-11-01',
    startsOn: '2026-11-01',
    skippedUntil: null,
  };
}

const data: StoredData = {
  schemaVersion: 2,
  meta: { createdAt: NOW.toISOString(), migratedFromLegacy: false },
  goals: [],
  habits: [
    {
      id: 'h',
      title: 'Leitura',
      createdAt: '2026-11-01',
      goalIds: [],
      tasks: [
        task('a', 'Ler', 'daily'),
        task('b', 'Resumir', 'weekly'),
        task('c', 'Doar', 'monthly'),
      ],
    },
  ],
};

beforeEach(async () => {
  jest.useFakeTimers({ now: NOW, doNotFake: ['nextTick', 'setImmediate', 'queueMicrotask'] });
  await AsyncStorage.clear();
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
});
afterEach(() => jest.useRealTimers());

it('excluir a tarefa do meio mantem a repeticao certa nas outras', async () => {
  const store = createStore(createRepository(AsyncStorage, () => NOW));
  await store.load();
  const showMessage = jest.fn();
  await render(
    <StoreProvider store={store}>
      <HabitsForm id="h" hideForm={jest.fn()} showMessage={showMessage} handleDelete={jest.fn()} />
    </StoreProvider>,
  );

  // abre as tres tarefas: cada uma mostra a repeticao escolhida
  for (const chevron of screen.getAllByTestId('task-expand')) {
    await fireEvent.press(chevron);
  }
  expect(screen.getByText('Diário')).toBeTruthy();
  expect(screen.getByText('Semanal')).toBeTruthy();
  expect(screen.getByText('Mensal')).toBeTruthy();

  // exclui a do meio (confirmando a mensagem)
  await fireEvent.press(screen.getAllByTestId('task-delete')[1]);
  const confirm = showMessage.mock.calls.at(-1)[3];
  await act(() => confirm());

  expect(screen.getByDisplayValue('Ler')).toBeTruthy();
  expect(screen.getByDisplayValue('Doar')).toBeTruthy();
  expect(screen.queryByDisplayValue('Resumir')).toBeNull();
  expect(screen.queryByText('Semanal')).toBeNull();
  expect(screen.getByText('Diário')).toBeTruthy();
  expect(screen.getByText('Mensal')).toBeTruthy();
});
