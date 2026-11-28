import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import GenericButton from '../../components/Buttons/Generic';
import ModalMessage from '../../components/ModalMessage';
import { BackupFormatError } from '../../data/backup';
import { MESSAGES, backupImportConfirmation, failureMessage } from '../../domain/messages';
import { useGoals, useHabits } from '../../hooks/useAppData';
import { useBackup } from '../../hooks/useBackup';
import { useMessageModal } from '../../hooks/useMessageModal';
import THEME from '../../theme';

function errorText(error: unknown, fallback: string): string {
  return error instanceof BackupFormatError ? error.message : fallback;
}

/**
 * Exportar e importar backup em JSON (rota modal `/backup`).
 */
export default function Backup() {
  const router = useRouter();
  const goals = useGoals();
  const habits = useHabits();
  const backup = useBackup();
  const modal = useMessageModal();

  async function handleExport() {
    try {
      await backup.exportBackup();
      modal.show(MESSAGES.backupExported);
    } catch (error) {
      console.warn('Falha ao exportar o backup:', error);
      modal.show(failureMessage('Não foi possível gerar o backup. Tente de novo.'));
    }
  }

  async function handleImport() {
    let data;
    try {
      data = await backup.pickBackup();
    } catch (error) {
      modal.show(failureMessage(errorText(error, 'Não foi possível ler o arquivo escolhido.')));
      return;
    }
    if (!data) return;

    const picked = data;
    modal.show(backupImportConfirmation(picked.goals.length, picked.habits.length), {
      yes: async () => {
        try {
          await backup.applyBackup(picked);
          modal.show(MESSAGES.backupImported);
        } catch (error) {
          console.warn('Falha ao importar o backup:', error);
          modal.show(failureMessage('Não foi possível gravar os dados do backup.'));
        }
      },
    });
  }

  function close() {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.card}>
          <View style={styles.header}>
            <Feather name="save" size={28} color={THEME.COLORS.PRIMARY800} />
            <Text style={styles.title} accessibilityRole="header">
              BACKUP
            </Text>
          </View>

          <Text style={styles.body}>
            Salve uma cópia das suas metas e hábitos em um arquivo JSON, ou restaure os dados a
            partir de um backup.
          </Text>
          <Text style={styles.summary}>
            Agora: {goals.length} {goals.length === 1 ? 'meta' : 'metas'} e {habits.length}{' '}
            {habits.length === 1 ? 'hábito' : 'hábitos'}.
          </Text>

          <View style={styles.buttons}>
            <GenericButton
              icon="download"
              text="EXPORTAR"
              backgroundColor={THEME.COLORS.SUCCESS}
              iconColor={THEME.COLORS.TEXT}
              txtColor={THEME.COLORS.TEXT}
              height={44}
              width={200}
              borderRadius={5}
              fontSize={18}
              fontFamily={THEME.FONTS.MEDIUM}
              handleFunction={handleExport}
            />
            <GenericButton
              icon="upload"
              text="IMPORTAR"
              backgroundColor={THEME.COLORS.PRIMARY800}
              iconColor={THEME.COLORS.TEXT}
              txtColor={THEME.COLORS.TEXT}
              height={44}
              width={200}
              borderRadius={5}
              fontSize={18}
              fontFamily={THEME.FONTS.MEDIUM}
              handleFunction={handleImport}
            />
            <GenericButton
              icon="skip-back"
              text="VOLTAR"
              backgroundColor={THEME.COLORS.ALERT800}
              iconColor={THEME.COLORS.SUCCESS}
              txtColor={THEME.COLORS.SUCCESS}
              height={44}
              width={200}
              borderRadius={5}
              fontSize={18}
              fontFamily={THEME.FONTS.MEDIUM}
              handleFunction={close}
            />
          </View>
        </View>
      </ScrollView>

      {modal.current && (
        <ModalMessage
          key={modal.current.id}
          hide={modal.hide}
          yes={modal.current.yes}
          title={modal.current.title}
          message={modal.current.message}
          type={modal.current.type}
          closeOnEnd={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: THEME.COLORS.BACKGROUND,
  },
  scroll: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: THEME.COLORS.ALERT900,
    borderRadius: 10,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  title: {
    color: THEME.COLORS.PRIMARY800,
    fontFamily: THEME.FONTS.BOLD,
    fontSize: 24,
  },
  body: {
    color: THEME.COLORS.PRIMARY900,
    fontFamily: THEME.FONTS.REGULAR,
    fontSize: 16,
    lineHeight: 22,
  },
  summary: {
    color: THEME.COLORS.PRIMARY900,
    fontFamily: THEME.FONTS.MEDIUM,
    fontSize: 16,
    marginTop: 12,
  },
  buttons: {
    alignItems: 'center',
    gap: 12,
    marginTop: 20,
  },
});
