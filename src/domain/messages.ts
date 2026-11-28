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
  backupExported: {
    title: 'SUCESSO',
    message: 'Backup gerado! Guarde o arquivo em um lugar seguro.',
    type: 'success',
  },
  backupImported: {
    title: 'SUCESSO',
    message: 'Backup importado com sucesso!',
    type: 'success',
  },
} satisfies Record<string, Message>;

/** Confirmacao antes de substituir os dados pelos do backup. */
export function backupImportConfirmation(goals: number, habits: number): Message {
  return {
    title: 'CONFIRMAÇÃO',
    message: `Importar ${goals} ${goals === 1 ? 'meta' : 'metas'} e ${habits} ${
      habits === 1 ? 'hábito' : 'hábitos'
    }? As metas e hábitos atuais serão substituídos.`,
    type: 'warning',
  };
}

/** Contador de atrasadas de uma tarefa na Home. */
export function lateCountLabel(count: number): string {
  return `${count} ${count === 1 ? 'atrasada' : 'atrasadas'}`;
}

/** Confirmacao antes de pular as atrasadas de uma tarefa. */
export function skipLateConfirmation(taskTitle: string, count: number): Message {
  const what = count === 1 ? 'a atividade atrasada' : `as ${count} atividades atrasadas`;
  return {
    title: 'CONFIRMAÇÃO',
    message: `Pular ${what} de "${taskTitle}"? Elas deixam de aparecer como atrasadas, mas ainda podem ser marcadas na aba Hábitos.`,
    type: 'warning',
  };
}

export function failureMessage(message: string): Message {
  return { title: 'OPS!', message, type: 'warning' };
}
