import AsyncStorage from '@react-native-async-storage/async-storage';

import { LEGACY_GOALS_KEY, LEGACY_HABITS_KEY } from '../legacy';
import { migrateLegacyToV1 } from '../migrations';
import { StorageReadError, createRepository } from '../repository';
import { STORAGE_KEY, type StoredData } from '../schema';

const NOW = new Date(2026, 10, 26, 10, 30);

const legacyGoals = JSON.stringify([
  {
    id: 'g1',
    goal: 'Perder 10kg',
    time: '1 ano',
    indicators: ['Treino'],
    linked: false,
    createdAt: '5/11/2026',
  },
]);
const legacyHabits = JSON.stringify([
  {
    id: 'h1',
    habit: 'Leitura',
    createdAt: '5/11/2026',
    linked: ['g1'],
    checklists: [
      {
        title: 'Ler',
        repeat: 'Diário',
        done: false,
        historic: ['05/11/2026'],
        created: '05/11/2026',
      },
    ],
  },
]);

async function seedLegacy() {
  await AsyncStorage.setItem(LEGACY_GOALS_KEY, legacyGoals);
  await AsyncStorage.setItem(LEGACY_HABITS_KEY, legacyHabits);
}

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('repositorio', () => {
  it('migra as chaves antigas na primeira leitura e grava a chave nova', async () => {
    await seedLegacy();
    const repo = createRepository(AsyncStorage, () => NOW);

    const result = await repo.load();

    expect(result.source).toBe('migrated');
    expect(result.data.goals[0].title).toBe('Perder 10kg');
    expect(result.data.habits[0].tasks[0].history).toEqual(['2026-11-05']);
    expect(JSON.parse((await AsyncStorage.getItem(STORAGE_KEY))!)).toEqual(result.data);
  });

  it('mantem as chaves antigas intactas depois da migracao e das gravacoes', async () => {
    await seedLegacy();
    const repo = createRepository(AsyncStorage, () => NOW);

    const { data } = await repo.load();
    await repo.save({ ...data, goals: [], habits: [] });

    expect(await AsyncStorage.getItem(LEGACY_GOALS_KEY)).toBe(legacyGoals);
    expect(await AsyncStorage.getItem(LEGACY_HABITS_KEY)).toBe(legacyHabits);
  });

  it('nao migra de novo quando a chave nova ja existe', async () => {
    await seedLegacy();
    const first = await createRepository(AsyncStorage, () => NOW).load();
    await createRepository(AsyncStorage, () => NOW).save({ ...first.data, goals: [] });

    const later = new Date(2027, 0, 1);
    const second = await createRepository(AsyncStorage, () => later).load();

    expect(second.source).toBe('stored');
    expect(second.data.goals).toEqual([]);
    expect(second.data.meta.createdAt).toBe(NOW.toISOString());
  });

  it('atualiza o v1 gravado para o v2, guardando uma copia do v1', async () => {
    await seedLegacy();
    const v1 = migrateLegacyToV1(
      { goals: JSON.parse(legacyGoals), habits: JSON.parse(legacyHabits) },
      NOW,
    ).data;
    const rawV1 = JSON.stringify(v1);
    await AsyncStorage.setItem(STORAGE_KEY, rawV1);

    const result = await createRepository(AsyncStorage, () => NOW).load();

    expect(result.source).toBe('stored');
    expect(result.data.schemaVersion).toBe(2);
    expect(JSON.parse((await AsyncStorage.getItem(STORAGE_KEY))!)).toEqual(result.data);
    expect(await AsyncStorage.getItem(`${STORAGE_KEY}:v1`)).toBe(rawV1);
    expect(await AsyncStorage.getItem(LEGACY_GOALS_KEY)).toBe(legacyGoals);
    expect(await AsyncStorage.getItem(LEGACY_HABITS_KEY)).toBe(legacyHabits);
  });

  it('nao regrava nem copia quando o gravado ja esta na versao atual', async () => {
    const first = await createRepository(AsyncStorage, () => NOW).load();
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    const setItem = AsyncStorage.setItem as jest.Mock;
    const callsBefore = setItem.mock.calls.length;

    const second = await createRepository(AsyncStorage, () => NOW).load();

    expect(second.data).toEqual(first.data);
    expect(setItem.mock.calls.length).toBe(callsBefore);
    expect(await AsyncStorage.getItem(STORAGE_KEY)).toBe(raw);
    expect(await AsyncStorage.getItem(`${STORAGE_KEY}:v1`)).toBeNull();
  });

  it('nao sobrescreve a copia do v1 que ja existe', async () => {
    const v1 = migrateLegacyToV1({ goals: null, habits: null }, NOW).data;
    await AsyncStorage.setItem(`${STORAGE_KEY}:v1`, 'copia antiga');
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(v1));

    await createRepository(AsyncStorage, () => NOW).load();

    expect(await AsyncStorage.getItem(`${STORAGE_KEY}:v1`)).toBe('copia antiga');
  });

  it('cria armazenamento vazio quando nao ha chave nenhuma', async () => {
    const result = await createRepository(AsyncStorage, () => NOW).load();

    expect(result.source).toBe('migrated');
    expect(result.data).toMatchObject({
      goals: [],
      habits: [],
      meta: { migratedFromLegacy: false },
    });
    expect(await AsyncStorage.getItem(LEGACY_GOALS_KEY)).toBeNull();
    expect(await AsyncStorage.getItem(LEGACY_HABITS_KEY)).toBeNull();
  });

  it('nao grava nada quando a chave antiga esta corrompida', async () => {
    await AsyncStorage.setItem(LEGACY_GOALS_KEY, '[{"id":');
    const repo = createRepository(AsyncStorage, () => NOW);

    await expect(repo.load()).rejects.toBeInstanceOf(StorageReadError);
    expect(await AsyncStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(await AsyncStorage.getItem(LEGACY_GOALS_KEY)).toBe('[{"id":');
  });

  it('nao sobrescreve a chave nova quando ela esta corrompida', async () => {
    await AsyncStorage.setItem(STORAGE_KEY, '{"schemaVersion":1');
    await seedLegacy();

    await expect(createRepository().load()).rejects.toBeInstanceOf(StorageReadError);
    expect(await AsyncStorage.getItem(STORAGE_KEY)).toBe('{"schemaVersion":1');
  });

  it('recusa gravar dado invalido', async () => {
    const repo = createRepository(AsyncStorage, () => NOW);
    const { data } = await repo.load();
    const invalid = { ...data, goals: [{ id: '' }] } as unknown as StoredData;

    await expect(repo.save(invalid)).rejects.toThrow();
    expect(JSON.parse((await AsyncStorage.getItem(STORAGE_KEY))!)).toEqual(data);
  });

  it('grava em fila: a ultima chamada vence', async () => {
    const repo = createRepository(AsyncStorage, () => NOW);
    const { data } = await repo.load();
    const goal = { id: 'g', title: 'A', deadline: 'x', indicators: [], createdAt: '2026-11-26' };

    await Promise.all([
      repo.save({ ...data, goals: [goal] }),
      repo.save({ ...data, goals: [{ ...goal, title: 'B' }] }),
    ]);

    const stored = JSON.parse((await AsyncStorage.getItem(STORAGE_KEY))!) as StoredData;
    expect(stored.goals[0].title).toBe('B');
  });
});
