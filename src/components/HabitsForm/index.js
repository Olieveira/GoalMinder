import {
  Container,
  CenterView,
  Frame,
  Label,
  ButtonsView,
  VerticalButtonsView,
  GoalsLabelView,
  DefaultView,
  HorizontalGoalsView,
  GoalsText,
  BgCenterView,
  HeaderView,
  HeaderTitle,
} from './styles';
import Input from '../Input';
import CircleAdd from '../Buttons/CircleAdd';
import { Keyboard, KeyboardAvoidingView } from 'react-native';
import { useHabitForm } from '../../hooks/useHabitForm';
import { RFPercentage } from 'react-native-responsive-fontsize';
import GenericButton from '../Buttons/Generic';
import THEME from '../../theme';
import { Feather } from '@expo/vector-icons';
import ShowChecks from '../ShowChecks';
import { useRef } from 'react';
import { LayoutAnimation } from 'react-native';
import { View } from 'react-native-animatable';

/**
 * Formulário de cadastro e edição de hábito.
 *
 * @param {object} props
 * @param {() => void} props.hideForm Fecha o formulário.
 * @param {(title: string, message: string, type: import('../../domain/messages').MessageType, yes?: () => unknown, closeOnEnd?: boolean) => void} props.showMessage
 *   Exibe mensagens.
 * @param {string} [props.id] ID do hábito (quando chamado para edição). Sem ID, cadastra.
 * @param {(id: string) => void} props.handleDelete Exclui o hábito aberto.
 */
export default function HabitsForm({ hideForm, showMessage, id, handleDelete }) {
  const form = useHabitForm(id);

  // referência aos scrollView's para manipulá-los
  const checkListsScroll = useRef(null);
  const centerViewScroll = useRef(null);

  /**
   *  Adiciona uma atividade e rola as listas para o final.
   */
  function handleAddCheckList() {
    LayoutAnimation.configureNext({
      duration: 100,
      update: {
        type: LayoutAnimation.Types.easeInEaseOut,
      },
    });

    form.addTask();

    // usa os Ref's para rodar as scrolls para final.
    checkListsScroll.current.scrollToEnd({ animated: true });
    centerViewScroll.current.scrollToEnd({ animated: true });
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
    <Container onPress={Keyboard.dismiss} animation="fadeIn" delay={200}>
      <BgCenterView>
        <HeaderView>
          <HeaderTitle>{form.isEdit ? 'EDITAR' : 'NOVO HÁBITO'}</HeaderTitle>
        </HeaderView>
        <CenterView
          ref={centerViewScroll}
          shouldCancelWhenOutside={false}
          contentContainerStyle={{
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <DefaultView style={{ margin: RFPercentage(1.8) }}>
            <Input
              style={{ focused: true }}
              placeholder="Ex.: Parar de fumar."
              icon="repeat"
              label="HÁBITO"
              onChangeText={form.setTitle}
              returnKeyType="next"
              value={form.title}
              infoShowFunction={() =>
                showMessage(
                  'DICA',
                  'Estabeleça um hábito que possa ser alcançado e periódicamente mensurado para o acompanhamento de seu progresso!',
                  'info',
                )
              }
            />
          </DefaultView>
          <GoalsLabelView>
            <Feather name="shuffle" size={18} color={THEME.COLORS.BACKGROUND} />
            <DefaultView>
              <Label>VINCULAR METAS</Label>
              <Feather
                style={{ position: 'absolute', right: -RFPercentage(3), top: -RFPercentage(1) }}
                name="info"
                size={17}
                color={THEME.COLORS.BACKGROUND}
                onPress={() =>
                  showMessage(
                    'RELACIONAR METAS',
                    'Vincule seu hábito com as metas cadastradas!\n\nIsso facilitará a vizualização e o acompanhamento de seu progresso!',
                    'info',
                  )
                }
              />
            </DefaultView>
          </GoalsLabelView>

          <DefaultView
            style={{
              flex: 1,
              width: RFPercentage(46),
              maxHeight: RFPercentage(45),
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <Frame
              nestedScrollEnabled={true}
              style={{ padding: RFPercentage(1) }}
              contentContainerStyle={{
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <KeyboardAvoidingView behavior="position" enabled>
                {form.links.length > 0 &&
                  form.links.map((item, index) => (
                    <DefaultView key={index}>
                      <HorizontalGoalsView>
                        <Feather name="target" size={20} color={THEME.COLORS.ALERT900} />
                        <GoalsText>{item.label}</GoalsText>
                        <DefaultView
                          animation={item.linked ? 'fadeIn' : 'fadeOut'}
                          duration={item.linked ? 700 : 300}
                          direction={item.linked ? null : 'alternate-reverse'}
                        >
                          <Feather
                            name={item.linked ? 'shuffle' : 'refresh-cw'}
                            size={18}
                            color={item.linked ? THEME.COLORS.TEXT : THEME.COLORS.ALERT900}
                            onPress={() => {
                              form.toggleLink(item.goalId);
                            }}
                          />
                        </DefaultView>
                      </HorizontalGoalsView>
                    </DefaultView>
                  ))}
                {form.links.length <= 0 && (
                  <DefaultView
                    style={{
                      justifyContent: 'center',
                      alignItems: 'center',
                      backgroundColor: THEME.COLORS.PRIMARY800,
                      padding: RFPercentage(1),
                      borderRadius: 5,
                      borderColor: THEME.COLORS.BACKGROUND,
                      borderWidth: 2,
                    }}
                  >
                    <Feather
                      style={{ marginBottom: RFPercentage(0.8) }}
                      name="info"
                      size={24}
                      color={THEME.COLORS.ALERT900}
                    />
                    <GoalsText style={{ textAlign: 'center' }}>
                      {
                        'Nenhuma meta cadastrada!\n\nCrie novas METAS para vinculá-las com seus hábitos.\n'
                      }
                    </GoalsText>
                  </DefaultView>
                )}
              </KeyboardAvoidingView>
            </Frame>
          </DefaultView>

          <GoalsLabelView>
            <Feather name="check-square" size={18} color={THEME.COLORS.BACKGROUND} />
            <DefaultView>
              <Label>CHECKLIST&apos;S</Label>
              <Feather
                style={{ position: 'absolute', right: -RFPercentage(3), top: -RFPercentage(1) }}
                name="info"
                size={17}
                color={THEME.COLORS.BACKGROUND}
                onPress={() =>
                  showMessage(
                    'CHECKLISTS',
                    'Crie atividades frequentes e fortaleça sua caminhada para a habituação!\n\nIsso ajuda a proporcionar recompensas ao seu cérebro sempre que uma atividade é realizada.',
                    'info',
                  )
                }
              />
            </DefaultView>
          </GoalsLabelView>

          <DefaultView style={{ flex: 1, width: RFPercentage(46), maxHeight: RFPercentage(53) }}>
            <Frame
              ref={checkListsScroll}
              nestedScrollEnabled={true}
              style={{ marginBottom: RFPercentage(1) }}
              contentContainerStyle={{
                alignItems: 'center',
                padding: RFPercentage(1),
              }}
            >
              <KeyboardAvoidingView behavior="position" enabled>
                {form.tasks.length > 0 &&
                  form.tasks.map((item, index) => (
                    <DefaultView key={index} animation={'fadeIn'} duration={350}>
                      <ShowChecks
                        placeholder={'Ex.: Ler 10 páginas.'}
                        item={form.tasks[index]}
                        onChangeText={(text) => {
                          form.setTaskTitle(index, text);
                        }}
                        onSelectValue={(repeat) => {
                          form.setTaskRepeat(index, repeat);
                        }}
                        onDeleteCheck={() => {
                          showMessage(
                            'CONFIRMAÇÃO',
                            'Tem certeza que deseja excluir essa atividade?',
                            'warning',
                            () => form.removeTask(index), // deleta o check
                            true, // fechar ao pressionar sim
                          );
                        }}
                      />
                    </DefaultView>
                  ))}

                {form.tasks.length < 1 && (
                  <DefaultView
                    style={{
                      justifyContent: 'center',
                      alignItems: 'center',
                      backgroundColor: THEME.COLORS.PRIMARY800,
                      padding: RFPercentage(1),
                      borderRadius: 5,
                      borderColor: THEME.COLORS.BACKGROUND,
                      borderWidth: 2,
                    }}
                  >
                    <Feather
                      style={{ marginBottom: RFPercentage(0.8) }}
                      name="activity"
                      size={24}
                      color={THEME.COLORS.ALERT900}
                    />
                    <GoalsText style={{ textAlign: 'center' }}>
                      {'Cadastre atividades e realize durante seu caminho à habituação!\n'}
                    </GoalsText>
                  </DefaultView>
                )}
              </KeyboardAvoidingView>

              <DefaultView
                animation={'tada'}
                iterationCount="infinite"
                duration={1000}
                iterationDelay={800}
              >
                <CircleAdd AddFunction={() => handleAddCheckList()} />
              </DefaultView>
            </Frame>
          </DefaultView>
        </CenterView>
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

          {form.isEdit && (
            <View style={{ paddingBottom: RFPercentage(1) }}>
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
                  showMessage(
                    'CONFIRMAÇÃO',
                    'Tem certeza que deseja excluir essa meta?',
                    'warning',
                    () => {
                      handleDelete(id);
                      hideForm();
                    },
                  );
                }}
                width={RFPercentage(20)}
              />
            </View>
          )}
        </VerticalButtonsView>
      </BgCenterView>
    </Container>
  );
}
