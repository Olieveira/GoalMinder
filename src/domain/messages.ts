/**
 * Mensagens mostradas no ModalMessage, com os textos atuais (inclusive os que
 * falam "meta" no formulario de habito e o tipo "confirmation", que nao existe e
 * deixa a mensagem sem icone e sem cor).
 */

export type MessageType = 'info' | 'warning' | 'success' | 'confirmation';

export type Message = {
  title: string;
  message: string;
  type: MessageType;
};

export const MESSAGES = {
  goalCreated: { title: 'SUCESSO', message: 'Meta cadastrada com sucesso!', type: 'success' },
  goalCreateInvalid: {
    title: 'OPS!',
    message: 'Preencha os campos para cadastrar uma meta!',
    type: 'warning',
  },
  goalEdited: { title: 'SUCESSO', message: 'Meta editada com sucesso!', type: 'success' },
  goalEditInvalid: {
    title: 'OPS!',
    message: 'Preencha os campos para editar uma meta!',
    type: 'warning',
  },
  goalDeleted: { title: 'SUCESSO', message: 'Meta excluída com sucesso!', type: 'confirmation' },
  goalNotFound: {
    title: 'ID não encontrado!',
    message: 'Se o item selecionado existir e esse erro persistir, contacte o desenvolvedor!',
    type: 'warning',
  },
  goalsDeletedAll: {
    title: 'SUCESSO',
    message: 'Todas as metas foram excluídas com sucesso!',
    type: 'success',
  },
  habitCreated: { title: 'SUCESSO', message: 'Hábito cadastrado com sucesso!', type: 'success' },
  habitCreateInvalid: {
    title: 'OPS!',
    message: 'Preencha os campos para cadastrar uma meta!',
    type: 'warning',
  },
  habitEdited: { title: 'SUCESSO!', message: 'Hábito editado com sucesso!', type: 'success' },
  habitEditInvalid: {
    title: 'OPS!',
    message: 'Preencha os campos para editar uma meta!',
    type: 'warning',
  },
  habitDeleted: { title: 'SUCESSO', message: 'Item excluído com sucesso!', type: 'success' },
  habitsDeletedAll: {
    title: 'SUCESSO',
    message: 'Todos os hábitos foram excluídos com sucesso!',
    type: 'success',
  },
} satisfies Record<string, Message>;
