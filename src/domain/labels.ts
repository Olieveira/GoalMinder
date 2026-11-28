import type { Repeat } from '../data/schema';

/** Textos de repeticao, iguais em todas as telas. */

const LABELS: Record<Repeat, string> = {
  daily: 'Diário',
  weekly: 'Semanal',
  monthly: 'Mensal',
  once: 'Único',
};

/** Opcoes da lista de repeticao do formulario de habito, na ordem da tela. */
export const REPEAT_OPTIONS: { value: Exclude<Repeat, 'once'>; label: string }[] = [
  { value: 'daily', label: LABELS.daily },
  { value: 'weekly', label: LABELS.weekly },
  { value: 'monthly', label: LABELS.monthly },
];

export function repeatLabel(repeat: Repeat): string {
  return LABELS[repeat];
}

export function hasRepeat(repeat: Repeat): boolean {
  return repeat !== 'once';
}

/**
 * Formulario: a chave "Repeticoes" fica ligada quando ha repeticao. Ligar a
 * chave sem escolher uma opcao continua sendo tarefa unica.
 */
export function formRepeatEnabled(repeat: Repeat): boolean {
  return hasRepeat(repeat);
}

export function formRepeatSelectedLabel(repeat: Repeat): string {
  return repeat === 'once' ? 'Selecione' : LABELS[repeat];
}

/** Titulo de cada aba (no web vira o titulo da pagina). */
export const TAB_TITLES = { index: 'HOME', goals: 'METAS', habits: 'HÁBITOS' } as const;
