import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, renderHook } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { createRepository } from '../../data/repository';
import { STORAGE_KEY } from '../../data/schema';
import { createStore } from '../../state/store';
import { StoreProvider, useGoals } from '../useAppData';
import { useBackup } from '../useBackup';
import { useGoalActions } from '../useGoalActions';

const mockFiles: Record<string, string> = {};
let mockPicked: string | null = null;
jest.mock('../../services/backupFile', () => ({
  saveBackupFile: async (name: string, contents: string) => {
    mockFiles[name] = contents;
  },
  pickBackupFile: async () => mockPicked,
}));

beforeEach(async () => {
  await AsyncStorage.clear();
  for (const name of Object.keys(mockFiles)) delete mockFiles[name];
  mockPicked = null;
});

async function setup() {
  const store = createStore(createRepository(AsyncStorage));
  await store.load();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <StoreProvider store={store}>{children}</StoreProvider>
  );
  return renderHook(() => ({ backup: useBackup(), goals: useGoals(), actions: useGoalActions() }), {
    wrapper,
  });
}

describe('useBackup', () => {
  it('exporta, altera e importa de volta os mesmos dados', async () => {
    const { result } = await setup();
    await act(() =>
      result.current.actions.create({ title: 'Ler', deadline: '1 ano', indicators: ['a'] }),
    );
    const before = result.current.goals;

    await act(() => result.current.backup.exportBackup());
    const [name] = Object.keys(mockFiles);
    expect(name).toMatch(/^goalminder-backup-\d{4}-\d{2}-\d{2}\.json$/);

    await act(() => result.current.actions.removeAll());
    expect(result.current.goals).toEqual([]);

    mockPicked = mockFiles[name];
    let data;
    await act(async () => {
      data = await result.current.backup.pickBackup();
    });
    // escolher o arquivo nao aplica nada
    expect(result.current.goals).toEqual([]);

    await act(() => result.current.backup.applyBackup(data!));
    expect(result.current.goals).toEqual(before);
    expect(JSON.parse((await AsyncStorage.getItem(STORAGE_KEY))!).goals).toEqual(before);
  });

  it('devolve null quando o usuario cancela a escolha', async () => {
    const { result } = await setup();
    let data;
    await act(async () => {
      data = await result.current.backup.pickBackup();
    });
    expect(data).toBeNull();
  });
});
