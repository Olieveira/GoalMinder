import AsyncStorage from '@react-native-async-storage/async-storage';

import { LEGACY_HABITS_KEY } from '../../data/legacy';
import { createRepository, type Repository } from '../../data/repository';
import { STORAGE_KEY } from '../../data/schema';
import { createStore } from '../store';

const NOW = new Date(2026, 10, 26, 10);
const goal = { id: 'g', title: 'A', deadline: 'x', indicators: [], createdAt: '2026-11-26' };

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('store', () => {
  it('carrega uma vez so, mesmo com chamadas simultaneas', async () => {
    const repo = createRepository(AsyncStorage, () => NOW);
    const load = jest.spyOn(repo, 'load');
    const store = createStore(repo);
    await Promise.all([store.load(), store.load()]);
    expect(load).toHaveBeenCalledTimes(1);
    expect(store.getState().status).toBe('ready');
  });

  it('avisa quem esta inscrito a cada alteracao', async () => {
    const store = createStore(createRepository(AsyncStorage, () => NOW));
    await store.load();
    const listener = jest.fn();
    const unsubscribe = store.subscribe(listener);
    await store.update((data) => ({ ...data, goals: [goal] }));
    expect(listener).toHaveBeenCalled();
    unsubscribe();
    expect(JSON.parse((await AsyncStorage.getItem(STORAGE_KEY))!).goals).toEqual([goal]);
  });

  it('fica em erro e recusa gravar quando a leitura falha', async () => {
    await AsyncStorage.setItem(LEGACY_HABITS_KEY, 'nao e json');
    const store = createStore(createRepository(AsyncStorage, () => NOW));
    await store.load();
    expect(store.getState().status).toBe('error');
    await expect(store.update((data) => data)).rejects.toThrow();
    expect(await AsyncStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('volta ao estado anterior se a gravacao falhar', async () => {
    const repo = createRepository(AsyncStorage, () => NOW);
    const store = createStore(repo);
    await store.load();
    const before = store.getState().data;
    const failing: Repository = { ...repo, save: () => Promise.reject(new Error('disco cheio')) };
    const failingStore = createStore(failing);
    await failingStore.load();
    await expect(failingStore.update((data) => ({ ...data, goals: [goal] }))).rejects.toThrow(
      'disco cheio',
    );
    expect(failingStore.getState().data?.goals).toEqual([]);
    expect(before?.goals).toEqual([]);
  });
});
