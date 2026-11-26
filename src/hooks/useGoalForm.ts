import { useState } from 'react';

import { isGoalInputValid } from '../domain/forms';
import { MESSAGES, type Message } from '../domain/messages';
import { useGoals } from './useAppData';
import { useGoalActions } from './useGoalActions';

export type SubmitResult = { ok: boolean; message: Message };

/**
 * Estado e envio do formulario de meta. Com `id` edita a meta; sem `id` cadastra.
 */
export function useGoalForm(id?: string) {
  const goals = useGoals();
  const actions = useGoalActions();
  const isEdit = id !== undefined;

  // Os valores iniciais vem da meta no momento em que o formulario abre.
  const [initial] = useState(() => (isEdit ? goals.find((goal) => goal.id === id) : undefined));
  const notFound = isEdit && initial === undefined;

  const [title, setTitle] = useState(initial?.title ?? '');
  const [deadline, setDeadline] = useState(initial?.deadline ?? '');
  const [indicators, setIndicators] = useState<(string | undefined)[]>(initial?.indicators ?? []);
  // Na edicao aparecem tantos campos quanto indicadores gravados (zero, se nao houver).
  const [indicatorCount, setIndicatorCount] = useState(initial ? initial.indicators.length : 1);

  function setIndicator(index: number, value: string) {
    setIndicators((previous) => {
      const next = [...previous];
      next[index] = value;
      return next;
    });
  }

  function addIndicator() {
    setIndicatorCount((count) => count + 1);
  }

  async function submit(): Promise<SubmitResult> {
    const input = { title, deadline, indicators };
    if (!isGoalInputValid(input)) {
      return { ok: false, message: isEdit ? MESSAGES.goalEditInvalid : MESSAGES.goalCreateInvalid };
    }
    if (isEdit) {
      await actions.edit(id, input);
      return { ok: true, message: MESSAGES.goalEdited };
    }
    await actions.create(input);
    return { ok: true, message: MESSAGES.goalCreated };
  }

  async function remove(): Promise<Message> {
    if (isEdit) await actions.remove(id);
    return MESSAGES.goalDeleted;
  }

  return {
    isEdit,
    notFound,
    title,
    setTitle,
    deadline,
    setDeadline,
    indicators,
    indicatorCount,
    setIndicator,
    addIndicator,
    submit,
    remove,
  };
}
