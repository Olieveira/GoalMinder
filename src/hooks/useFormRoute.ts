import { useRouter, type Href } from 'expo-router';
import { useCallback, useRef } from 'react';

import type { Message, MessageType } from '../domain/messages';
import { flashMessage } from '../state/flash';
import { useMessageModal } from './useMessageModal';

/**
 * Liga um formulario antigo (que chama `showMessage` e `hideForm`) a uma rota
 * modal. Mensagens aparecem sobre o formulario; a mensagem mostrada logo antes
 * de fechar (sucesso, exclusao, item nao encontrado) vai para a tela de baixo,
 * que a exibe ao voltar a ter foco, como acontecia com o formulario embutido.
 */
export function useFormRoute(fallback: Href) {
  const router = useRouter();
  const modal = useMessageModal();
  const lastShown = useRef<Message | null>(null);

  const showMessage = useCallback(
    (
      title: string,
      message: string,
      type: MessageType,
      yes?: () => unknown,
      closeOnEnd?: boolean,
    ) => {
      lastShown.current = { title, message, type };
      modal.show(lastShown.current, { yes, closeOnEnd: !!closeOnEnd });
    },
    [modal],
  );

  const hideMessage = useCallback(() => {
    lastShown.current = null;
    modal.hide();
  }, [modal]);

  /** Define a mensagem que a tela de baixo mostra quando o formulario fechar. */
  const flashOnClose = useCallback((message: Message) => {
    lastShown.current = message;
  }, []);

  const hideForm = useCallback(() => {
    if (lastShown.current) flashMessage(lastShown.current);
    lastShown.current = null;
    if (router.canGoBack()) router.back();
    else router.replace(fallback);
  }, [router, fallback]);

  return { message: modal.current, showMessage, hideMessage, hideForm, flashOnClose };
}
