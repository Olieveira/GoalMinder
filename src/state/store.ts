import { createRepository, type Repository } from '../data/repository';
import type { AppData, StoredData } from '../data/schema';

export type StoreStatus = 'idle' | 'loading' | 'ready' | 'error';

export type StoreState = {
  status: StoreStatus;
  data: StoredData | null;
  error: Error | null;
};

export type Store = ReturnType<typeof createStore>;

/**
 * Estado dos dados em memoria, com gravacao no repositorio a cada alteracao.
 *
 * As telas leem com `useSyncExternalStore` (ver hooks), entao todas veem o mesmo
 * dado sem buscar de novo ao ganhar foco.
 */
export function createStore(repository: Repository) {
  let state: StoreState = { status: 'idle', data: null, error: null };
  const listeners = new Set<() => void>();
  let loading: Promise<void> | null = null;

  function setState(next: StoreState) {
    state = next;
    listeners.forEach((listener) => listener());
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }

  function getState() {
    return state;
  }

  /** Carrega (e migra, se preciso) uma vez. Chamadas seguintes reaproveitam a primeira. */
  function load(): Promise<void> {
    if (!loading) {
      setState({ ...state, status: 'loading' });
      loading = repository.load().then(
        (result) => {
          if (result.warnings.length > 0) {
            console.warn('Migracao dos dados antigos com avisos:', result.warnings);
          }
          setState({ status: 'ready', data: result.data, error: null });
        },
        (error: unknown) => {
          console.error('Falha ao carregar os dados:', error);
          setState({
            status: 'error',
            data: null,
            error: error instanceof Error ? error : new Error(String(error)),
          });
        },
      );
    }
    return loading;
  }

  function requireData(): StoredData {
    if (state.status !== 'ready' || !state.data) {
      // Com erro de leitura nada e gravado, para nao sobrescrever o que esta no aparelho.
      throw new Error('Dados ainda nao carregados.');
    }
    return state.data;
  }

  /**
   * Aplica a alteracao na memoria (a tela atualiza na hora) e grava. Se a
   * gravacao falhar, volta ao estado anterior e repassa o erro.
   */
  async function update(change: (data: AppData) => AppData): Promise<void> {
    const previous = requireData();
    const { goals, habits } = change({ goals: previous.goals, habits: previous.habits });
    const next: StoredData = { ...previous, goals, habits };
    setState({ ...state, data: next });
    try {
      await repository.save(next);
    } catch (error) {
      if (state.data === next) setState({ ...state, data: previous });
      throw error;
    }
  }

  /** Troca tudo (importacao de backup). */
  async function replace(data: StoredData): Promise<void> {
    requireData();
    const saved = await repository.save(data);
    setState({ status: 'ready', data: saved, error: null });
  }

  return { subscribe, getState, load, update, replace };
}

export const appStore = createStore(createRepository());
