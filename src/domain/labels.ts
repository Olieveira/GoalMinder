import type { Repeat } from '../data/schema';

/**
 * Textos de repeticao de cada tela, iguais aos do app antigo. Cada tela tratava
 * `false` e "Nenhum" de um jeito, e isso continua assim ate a etapa de correcoes.
 */

const LABELS: Record<Exclude<Repeat, 'off'>, string> = {
  daily: 'Diário',
  weekly: 'Semanal',
  monthly: 'Mensal',
  none: 'Nenhum',
};

/** Opcoes da lista de repeticao do formulario de habito, na ordem da tela. */
export const REPEAT_OPTIONS: { value: Exclude<Repeat, 'off'>; label: string }[] = [
  { value: 'daily', label: LABELS.daily },
  { value: 'weekly', label: LABELS.weekly },
  { value: 'monthly', label: LABELS.monthly },
  { value: 'none', label: LABELS.none },
];

/** Home: repeticao desligada aparece como "Único"; "Nenhum" aparece como "Nenhum". */
export function homeRepeatLabel(repeat: Repeat): string {
  return repeat === 'off' ? 'Único' : LABELS[repeat];
}

/** Lista de habitos: tanto desligada quanto "Nenhum" aparecem como "Desativado". */
export function habitListHasRepeat(repeat: Repeat): boolean {
  return repeat !== 'off' && repeat !== 'none';
}

export function habitListRepeatLabel(repeat: Repeat): string {
  return repeat === 'off' || repeat === 'none' ? 'Desativado' : LABELS[repeat];
}

/** Formulario: a chave de repeticao fica ligada para qualquer valor que nao seja `off`. */
export function formRepeatEnabled(repeat: Repeat): boolean {
  return repeat !== 'off';
}

export function formRepeatSelectedLabel(repeat: Repeat): string {
  return repeat === 'off' ? 'Selecione' : LABELS[repeat];
}
