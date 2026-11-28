import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import type { Message } from '../domain/messages';
import { takeFlashMessage } from '../state/flash';

export type ShownMessage = Message & {
  /** Acao do botao "Sim". Sem ela o modal mostra so "Fechar". */
  yes?: () => unknown;
  /** Fecha o modal depois de executar `yes`. */
  closeOnEnd?: boolean;
  /** Muda a cada mensagem; use como `key` para remontar o modal a cada exibicao. */
  id: number;
};

let nextId = 0;

/**
 * Estado do ModalMessage de uma tela. Substitui os cinco estados que Metas e
 * Habitos repetiam (titulo, texto, tipo, acao e visibilidade).
 */
export function useMessageModal() {
  const [current, setCurrent] = useState<ShownMessage | null>(null);

  const show = useCallback(
    (message: Message, options: Pick<ShownMessage, 'yes' | 'closeOnEnd'> = {}) =>
      setCurrent({ ...message, ...options, id: ++nextId }),
    [],
  );
  const hide = useCallback(() => setCurrent(null), []);

  return { current, show, hide };
}

/**
 * Mostra, ao ganhar foco, a mensagem deixada por uma rota que acabou de fechar
 * (ver `flashMessage`).
 */
export function useFlashMessage(show: (message: Message) => void) {
  useFocusEffect(
    useCallback(() => {
      const message = takeFlashMessage();
      if (message) show(message);
    }, [show]),
  );
}
