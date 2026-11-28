import {
  createContext,
  createElement,
  useContext,
  useSyncExternalStore,
  type ReactNode,
} from 'react';

import type { Goal, Habit } from '../data/schema';
import { appStore, type Store, type StoreState } from '../state/store';

const StoreContext = createContext<Store>(appStore);

/** Troca o store (usado nos testes). Sem provider, as telas usam `appStore`. */
export function StoreProvider({ store, children }: { store: Store; children: ReactNode }) {
  return createElement(StoreContext.Provider, { value: store }, children);
}

export function useStore(): Store {
  return useContext(StoreContext);
}

export function useStoreState(): StoreState {
  const store = useStore();
  return useSyncExternalStore(store.subscribe, store.getState, store.getState);
}

const EMPTY_GOALS: Goal[] = [];
const EMPTY_HABITS: Habit[] = [];

export function useGoals(): Goal[] {
  return useStoreState().data?.goals ?? EMPTY_GOALS;
}

export function useHabits(): Habit[] {
  return useStoreState().data?.habits ?? EMPTY_HABITS;
}
