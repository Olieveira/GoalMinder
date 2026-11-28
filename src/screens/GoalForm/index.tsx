import { useLocalSearchParams } from 'expo-router';

import cloudsBg from '../../assets/cloudsBg.png';
import AddForm from '../../components/AddForm';
import ModalMessage from '../../components/ModalMessage';
import { useFormRoute } from '../../hooks/useFormRoute';
import { Bg, CenterAdvice, Clouds, GoalsScrollView } from '../Goals/styles';

/**
 * Formulario de meta como rota modal (`/goal/new` e `/goal/[id]`), sobre o
 * mesmo fundo da aba Metas.
 */
export default function GoalForm() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { message, showMessage, hideMessage, hideForm } = useFormRoute('/goals');

  return (
    <Bg>
      <Clouds
        source={cloudsBg}
        resizeMode="center"
        iterationCount={'infinite'}
        duration={30000}
        direction={'alternate-reverse'}
        animation={'pulse'}
      />

      <CenterAdvice animation={'fadeIn'} duration={1000} delay={300}>
        <GoalsScrollView />
        <AddForm id={id} hideForm={hideForm} showMessage={showMessage} />
      </CenterAdvice>

      {message && (
        <ModalMessage
          key={message.id}
          hide={hideMessage}
          yes={message.yes}
          title={message.title}
          message={message.message}
          type={message.type}
          closeOnEnd={false}
        />
      )}
    </Bg>
  );
}
