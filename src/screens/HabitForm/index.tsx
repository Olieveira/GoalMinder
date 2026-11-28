import { useLocalSearchParams } from 'expo-router';

import habitsBg from '../../assets/habitsBg.png';
import HabitsForm from '../../components/HabitsForm';
import ModalMessage from '../../components/ModalMessage';
import { MESSAGES } from '../../domain/messages';
import { useFormRoute } from '../../hooks/useFormRoute';
import { useHabitActions } from '../../hooks/useHabitActions';
import { FooterLicenseView, HabitsImage, ImageView, LicenseText, RootView } from '../Habits/styles';

/**
 * Formulario de habito como rota modal (`/habit/new` e `/habit/[id]`), sobre o
 * mesmo fundo da aba Habitos.
 */
export default function HabitForm() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { message, showMessage, hideMessage, hideForm, flashOnClose } = useFormRoute('/habits');
  const { remove } = useHabitActions();

  // O formulario chama a exclusao e fecha em seguida, sem esperar: a mensagem de
  // sucesso vai para a aba Habitos.
  function handleDelete(habitId: string) {
    flashOnClose(MESSAGES.habitDeleted);
    remove(habitId);
  }

  return (
    <RootView>
      <ImageView animation="fadeInDownBig" duration={1000}>
        <HabitsImage source={habitsBg} resizeMode={'center'} />
        <FooterLicenseView>
          <LicenseText>Designed by rawpixel.com / Freepik</LicenseText>
        </FooterLicenseView>
      </ImageView>

      <HabitsForm
        id={id}
        hideForm={hideForm}
        showMessage={showMessage}
        handleDelete={handleDelete}
      />

      {message && (
        <ModalMessage
          key={message.id}
          hide={hideMessage}
          yes={message.yes}
          title={message.title}
          message={message.message}
          type={message.type}
          closeOnEnd={message.closeOnEnd}
        />
      )}
    </RootView>
  );
}
