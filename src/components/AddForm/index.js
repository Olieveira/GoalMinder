import { Container, Frame, Label, ButtonsView, VerticalButtonsView } from './styles';
import Input from '../Input';
import CircleAdd from '../Buttons/CircleAdd';
import { useRef, useEffect } from 'react';
import { Keyboard, KeyboardAvoidingView } from 'react-native';
import { useGoalForm } from '../../hooks/useGoalForm';
import { MESSAGES } from '../../domain/messages';
import { RFPercentage } from 'react-native-responsive-fontsize';
import GenericButton from '../Buttons/Generic';
import THEME from '../../theme';
import { LayoutAnimation } from 'react-native';

/**
 * Formulário de cadastro e edição de meta.
 *
 * @param {object} props
 * @param {() => void} props.hideForm Fecha o formulário.
 * @param {(title: string, message: string, type: import('../../domain/messages').MessageType, yes?: () => unknown) => void} props.showMessage
 *   Exibe mensagens.
 * @param {string} [props.id] ID da meta (quando chamado para edição). Sem ID, cadastra.
 */
export default function AddForm({ hideForm, showMessage, id }) {
  const form = useGoalForm(id);

  // referência a scrollView
  const scrollViewRef = useRef(null);

  // animação de abertura e aviso quando a meta aberta para edição não existe
  useEffect(() => {
    LayoutAnimation.configureNext({
      duration: 300,
      update: {
        type: LayoutAnimation.Types.easeInEaseOut,
      },
    });

    if (form.notFound) {
      const { title, message, type } = MESSAGES.goalNotFound;
      showMessage(title, message, type);
      hideForm();
    }
    // so na abertura do formulario
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * Deleta o item que esta aberto (e desvincula a meta dos hábitos).
   */
  async function deleteItem() {
    // animação
    LayoutAnimation.configureNext({
      duration: 300,
      update: {
        type: LayoutAnimation.Types.easeInEaseOut,
      },
    });

    const { title, message, type } = await form.remove();

    showMessage(title, message, type);

    hideForm();
  }

  /**
   *  Incrementa a quantidade de indicadores e roda a scrollView para o final.
   */
  function handleAddIndicator() {
    LayoutAnimation.configureNext({
      duration: 100,
      update: {
        type: LayoutAnimation.Types.easeInEaseOut,
      },
    });

    form.addIndicator();
    scrollViewRef.current.scrollToEnd({ animated: true });
  }

  /**
   * Valida e grava (cadastro ou edição), exibindo o resultado.
   */
  async function handleSubmit() {
    const { ok, message } = await form.submit();

    showMessage(message.title, message.message, message.type);

    if (ok) hideForm();
  }

  return (
    <Container onPress={Keyboard.dismiss} animation="fadeIn">
      <Input
        style={{ focused: true }}
        placeholder="Ex.: Perder 10kg"
        icon="target"
        label="META"
        onChangeText={form.setTitle}
        returnKeyType="next"
        value={form.title}
        infoShowFunction={() =>
          showMessage('DICA', 'Busque sempre estabelecer metas mensuráveis e detalhadas!', 'info')
        }
      />
      <Input
        icon="watch"
        placeholder="Ex.: 1 ano"
        label="TEMPO"
        onChangeText={form.setDeadline}
        returnKeyType="next"
        infoShowFunction={() =>
          showMessage('DICA', 'Defina um tempo de conclusão realista e dentro do possível!', 'info')
        }
        value={form.deadline}
      />

      <Label>INDICADORES {form.indicatorCount > 1 ? '(' + form.indicatorCount + ')' : null}</Label>

      <Frame
        onPress={Keyboard.dismiss}
        ref={scrollViewRef}
        contentContainerStyle={{
          alignItems: 'center',
          padding: 10,
        }}
      >
        <KeyboardAvoidingView behavior="position" enabled>
          {Array.from(Array(form.indicatorCount).keys()).map((index) => (
            <Input
              key={index}
              icon="flag"
              placeholder="Ex.: Treino Diário"
              onChangeText={(text) => form.setIndicator(index, text)}
              returnKeyType={form.indicators.length > index + 1 ? 'next' : 'done'}
              value={form.indicators[index]}
            />
          ))}
        </KeyboardAvoidingView>
        <CircleAdd AddFunction={handleAddIndicator} />
      </Frame>

      <VerticalButtonsView>
        <ButtonsView>
          <GenericButton
            icon="skip-back"
            text="VOLTAR"
            backgroundColor={THEME.COLORS.ALERT800}
            iconColor={THEME.COLORS.SUCCESS}
            txtColor={THEME.COLORS.SUCCESS}
            borders={false}
            height={RFPercentage(5)}
            width={RFPercentage(20)}
            borderRadius={5}
            fontSize={RFPercentage(2.3)}
            fontFamily={THEME.FONTS.MEDIUM}
            handleFunction={hideForm}
          />

          <GenericButton
            icon="check-circle"
            text={form.isEdit ? 'EDITAR' : 'CADASTRAR'}
            backgroundColor={THEME.COLORS.SUCCESS}
            iconColor={THEME.COLORS.TEXT}
            txtColor={THEME.COLORS.TEXT}
            height={RFPercentage(5)}
            width={RFPercentage(20)}
            borderRadius={5}
            fontSize={RFPercentage(2.3)}
            fontFamily={THEME.FONTS.MEDIUM}
            handleFunction={handleSubmit}
          />
        </ButtonsView>
        <GenericButton
          icon="x-octagon"
          text="EXCLUIR"
          backgroundColor={THEME.COLORS.GOALS}
          iconColor={THEME.COLORS.TEXT}
          txtColor={THEME.COLORS.TEXT}
          borderRadius={5}
          fontSize={RFPercentage(2.3)}
          fontFamily={THEME.FONTS.MEDIUM}
          handleFunction={() => {
            showMessage('CONFIRMAÇÃO', 'Tem certeza que deseja excluir essa meta?', 'warning', () =>
              deleteItem(),
            );
          }}
          width={RFPercentage(20)}
          display={form.isEdit ? 'flex' : 'none'}
        />
      </VerticalButtonsView>
    </Container>
  );
}
