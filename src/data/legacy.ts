/**
 * Formato gravado pelas versoes antigas do app (ate a etapa 1 da modernizacao).
 *
 * As duas chaves continuam no aparelho como backup depois da migracao e nunca
 * sao escritas pelo codigo novo. Os tipos descrevem o que o app antigo gravava;
 * a migracao recebe `unknown` e confere cada campo, porque dado antigo pode vir
 * incompleto.
 */

export const LEGACY_GOALS_KEY = '@goalsmanagement:goals';
export const LEGACY_HABITS_KEY = '@goalsmanagement:habits';

/** Valores que o app antigo gravava em `repeat`. `false` e "Nenhum" significam tarefa unica. */
export type LegacyRepeat = false | 'Diário' | 'Semanal' | 'Mensal' | 'Nenhum';

export type LegacyGoal = {
  id: string;
  goal: string;
  /** Prazo em texto livre, por exemplo "1 ano". */
  time: string;
  /** Pode conter "" (o cadastro nao filtrava indicadores vazios). */
  indicators: string[];
  /** Campo morto: sempre `false`. O vinculo so existe no habito. */
  linked: false;
  /** "d/mm/aaaa": dia sem zero a esquerda, mes com zero. */
  createdAt: string;
};

export type LegacyChecklist = {
  title: string;
  repeat: LegacyRepeat;
  /** Flag inconsistente: a Home inverte, a aba Habitos recalcula. */
  done: boolean;
  /** Datas marcadas em "dd/mm/aaaa". Pode ter repeticoes. */
  historic: string[];
  /** "dd/mm/aaaa". */
  created: string;
};

export type LegacyHabit = {
  id: string;
  habit: string;
  /** "d/mm/aaaa". */
  createdAt: string;
  /** Ids das metas vinculadas. */
  linked: string[];
  checklists: LegacyChecklist[];
};
