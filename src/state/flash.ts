import type { Message } from '../domain/messages';

/**
 * Mensagem deixada por uma rota que fecha (por exemplo, "Meta cadastrada com
 * sucesso!") para a tela de baixo mostrar quando voltar a ter foco.
 */
let pending: Message | null = null;

export function flashMessage(message: Message) {
  pending = message;
}

export function takeFlashMessage(): Message | null {
  const message = pending;
  pending = null;
  return message;
}
