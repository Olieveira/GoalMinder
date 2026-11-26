import {
  RootView,
  HabitsImage,
  ImageView,
  FooterLicenseView,
  LicenseText,
  CenterView,
  HeaderView,
  HeaderTitle,
  DefaultView,
  DefaultHorizontalView,
  BodyText,
  HabitsView,
  HabitsScrollView,
  SuggestionTextView,
  AlphaBg,
  ChecksDataContainer,
  CloseView,
  ChecksDataHeader,
  ChecksDataTitle,
  ChecksDataBody,
  ChecksDataScroll,
  ChecksOptionView,
  ChecksDataOption,
  CheckName,
  AnimatedShowMoreView,
} from './styles';
import habitsBg from '../../assets/habitsBg.png';
import { useEffect, useState } from 'react';
import { Feather } from '@expo/vector-icons';
import THEME from '../../theme';
import { RFPercentage } from 'react-native-responsive-fontsize';
import ShowMore from '../../components/ShowMore';
import GenericButton from '../../components/Buttons/Generic';
import HabitsForm from '../../components/HabitsForm';
import { useNavigation } from 'expo-router';
import { useHabits } from '../../hooks/useAppData';
import { useHabitActions } from '../../hooks/useHabitActions';
import { useTaskOccurrences } from '../../hooks/useActivities';
import { useMessageModal } from '../../hooks/useMessageModal';
import { formatDateBR } from '../../domain/dates';
import { marksDirectly } from '../../domain/marking';
import { MESSAGES } from '../../domain/messages';
import ShowHabits from '../../components/ShowHabits';
import ModalMessage from '../../components/ModalMessage';
import { LayoutAnimation } from 'react-native';

export default function Habits() {
  const navigation = useNavigation();
  // controla visibilidade do formulario de hábitos
  const [formDisplay, setFormDisplay] = useState(false);
  // hábitos cadastrados
  const habits = useHabits();
  const habitActions = useHabitActions();

  // ID de um item passado para edição
  const [editId, setEditId] = useState(undefined);

  // Tarefa cuja lista de datas está aberta ({ habitId, taskId, now }) ou null
  const [checkDialog, setCheckDialog] = useState(null);
  const checkDataOptions = useTaskOccurrences(
    checkDialog?.habitId ?? null,
    checkDialog?.taskId ?? null,
    checkDialog?.now ?? null,
  );

  // Componente de exibição de mensagens
  const modal = useMessageModal();
  const { hide: hideModal } = modal;

  // restaura os estados quando a tela é desfocada
  useEffect(() => {
    const reset = navigation.addListener('blur', () => {
      setFormDisplay(false);
      setEditId(undefined);
      hideModal();
    });

    return reset;
  }, [navigation, hideModal]);

  /**
   * Animação usada sempre que a lista muda.
   */
  function animate() {
    LayoutAnimation.configureNext({
      duration: 300,
      update: {
        type: LayoutAnimation.Types.easeInEaseOut,
      },
    });
  }

  /**
   * Marca a tarefa: sem repetição marca direto na data de criação; com repetição
   * (inclusive "Nenhum") abre a lista de datas.
   *
   * @param {object} habito Hábito da tarefa.
   * @param {number} checkIndex Posição da tarefa no hábito.
   */
  function handleChangeBox(habito, checkIndex) {
    const task = habito.tasks[checkIndex];

    if (marksDirectly(task.repeat)) {
      animate();
      habitActions.toggleFromHabits(habito.id, task.id, task.createdAt);
    } else {
      // como no app antigo, o mesmo toque abre ou fecha a lista de datas
      setCheckDialog((current) =>
        current ? null : { habitId: habito.id, taskId: task.id, now: new Date() },
      );
    }
  }

  /**
   * Fecha a lista de datas da tarefa.
   */
  function closeCheckOptions() {
    setCheckDialog(null);
  }

  /**
   * Exibe uma mensagem no centro da tela.
   *
   * @param {string} title Título da mensagem.
   *
   * @param {string} message Mensagem central.
   *
   * @param {string} type Tipo da mensagem: "info" | "success" | "warning."
   *
   * @param {function} yes Função executada ao confirmar a mensagem.
   *
   * @param {boolean} closeOnEnd Boleano que define se a caixa de mensagem fecha ao executar a função.
   *
   */
  function showInfo(title, message, type, yes, closeOnEnd) {
    animate();
    modal.show({ title, message, type }, { yes, closeOnEnd: !!closeOnEnd });
  }

  /**
   * Muda o display do formulario
   */
  function changeDisplayForm(toEditId) {
    animate();

    toEditId != undefined ? setEditId(toEditId) : null; // atribui o id ao state se foi informado

    setFormDisplay(!formDisplay);
  }

  /**
   * Remove um hábito específico
   *
   * @param {string} id Id do hábito a ser removido
   */
  async function deleteItem(id) {
    animate();

    await habitActions.remove(id);

    const { title, message, type } = MESSAGES.habitDeleted;
    showInfo(title, message, type);
  }

  /**
   * Remove todos os hábitos cadastrados
   */
  async function deleteAll() {
    animate();

    await habitActions.removeAll();

    const { title, message, type } = MESSAGES.habitsDeletedAll;
    showInfo(title, message, type);
  }

  /**
   * Retorna um componente de exibição de sugestões
   *
   * @param {object} suggestions Objeto contendo title, array de icones e array de respectivos body text a serem gerados.
   *
   * @returns {JSX.Element}
   */
  function suggetionsComponent(suggestions) {
    return (
      <DefaultView>
        {suggestions.title !== undefined ? (
          <BodyText
            style={{
              color: 'white',
              textAlign: 'center',
              fontSize: RFPercentage(2.5),
            }}
          >
            {suggestions.title}
          </BodyText>
        ) : null}
        {suggestions.icon.map((item, index) => (
          <DefaultHorizontalView
            key={index}
            style={{
              backgroundColor: THEME.COLORS.ALERT900,
              width: RFPercentage(35),
            }}
          >
            <Feather name={item} size={20} color={THEME.COLORS.SUCCESS} />
            <SuggestionTextView>
              <BodyText
                style={{
                  color: THEME.COLORS.SUCCESS,
                  marginTop: 0,
                  textAlign: 'right',
                  fontSize: RFPercentage(2),
                }}
              >
                {suggestions.body[index]}
              </BodyText>
            </SuggestionTextView>
          </DefaultHorizontalView>
        ))}
      </DefaultView>
    );
  }

  return (
    <RootView>
      <ImageView animation="fadeInDownBig" duration={1000}>
        <HabitsImage source={habitsBg} resizeMode={'center'} />
        <FooterLicenseView>
          <LicenseText>Designed by rawpixel.com / Freepik</LicenseText>
        </FooterLicenseView>
      </ImageView>

      {!formDisplay && habits.length <= 0 && (
        <CenterView animation={'fadeIn'} duration={1000} delay={800}>
          <HeaderView>
            <DefaultView>
              <Feather name="award" size={RFPercentage(4)} color={THEME.COLORS.PRIMARY800} />
            </DefaultView>
            <HeaderTitle style={{ marginLeft: RFPercentage(2) }}>HÁBITOS</HeaderTitle>
          </HeaderView>
          <DefaultView style={{ backgroundColor: THEME.COLORS.ALERT800 }}>
            <Feather name="info" size={30} color={THEME.COLORS.PRIMARY900} />
            <BodyText style={{ color: THEME.COLORS.PRIMARY900, marginBottom: RFPercentage(2) }}>
              Nenhum hábito cadastrado!
            </BodyText>

            <GenericButton
              handleFunction={changeDisplayForm}
              icon="plus-circle"
              iconColor={THEME.COLORS.BACKGROUND}
              iconSize={24}
              text="Novo Hábito"
              height={RFPercentage(5)}
              width={RFPercentage(20)}
              backgroundColor={THEME.COLORS.ALERT900}
              borderRadius={5}
              txtColor={THEME.COLORS.BACKGROUND}
              fontFamily={THEME.FONTS.BOLD}
            />
          </DefaultView>
          <HabitsView>
            <BodyText
              style={{
                textAlign: 'left',
                alignSelf: 'flex-start',
                marginBottom: RFPercentage(1),
                marginLeft: RFPercentage(1),
              }}
            >
              Algumas sugestões:
            </BodyText>

            <HabitsScrollView style={{ maxHeight: RFPercentage(50) }}>
              <AnimatedShowMoreView animation={'fadeInLeft'} delay={500}>
                <ShowMore
                  icon="book-open"
                  title="Leitura"
                  bodyComponent={suggetionsComponent({
                    icon: ['trending-up', 'users', 'smile', 'heart'],
                    body: [
                      'Aumenta a capacidade cognitiva',
                      'Aumento da empatia',
                      'Melhora o bem-estar emocional além de ajudar a combater a ansiedade e melhorar o sono',
                      'Ajuda a reduzir a pressão arterial e risco de doenças cardíacas',
                    ],
                  })}
                />
              </AnimatedShowMoreView>

              <AnimatedShowMoreView animation={'fadeInLeft'} delay={900}>
                <ShowMore
                  icon="pause"
                  title="Parar de fumar"
                  bodyComponent={suggetionsComponent({
                    icon: ['activity', 'wind', 'smile', 'shield'],
                    body: [
                      'Melhoria da saúde cardiovascular',
                      'Melhoria da saúde respiratória',
                      'Benefícios estéticos além de economia financeira',
                      'Proteção para as pessoas ao redor',
                    ],
                  })}
                />
              </AnimatedShowMoreView>

              <AnimatedShowMoreView animation={'fadeInLeft'} delay={1200}>
                <ShowMore
                  icon="shopping-cart"
                  title="Dieta equilibrada"
                  bodyComponent={suggetionsComponent({
                    icon: ['activity', 'umbrella', 'shield', 'smile', 'moon'],
                    body: [
                      'Controle de peso',
                      'Prevenção de doenças crônicas',
                      'Melhoria do sistema imunológico',
                      'Melhoria do humor e do bem-estar geral',
                      'Melhoria da saúde mental e do sono',
                    ],
                  })}
                />
              </AnimatedShowMoreView>
            </HabitsScrollView>
          </HabitsView>
        </CenterView>
      )}
      {!formDisplay && habits.length > 0 && (
        <CenterView animation={'fadeIn'} duration={1000}>
          <HeaderView>
            <DefaultView>
              <Feather name="award" size={24} color={THEME.COLORS.BACKGROUND} />
            </DefaultView>
            <HeaderTitle style={{ marginLeft: RFPercentage(2) }}>Hábitos</HeaderTitle>
          </HeaderView>

          <HabitsView>
            <HabitsScrollView>
              {habits.map((habito, index) => (
                <DefaultView key={index}>
                  <ShowHabits
                    item={habito}
                    handleEdit={() => {
                      changeDisplayForm(habito.id);
                    }}
                    handleDelete={() =>
                      showInfo(
                        'CONFIRMAÇÃO',
                        `Deseja excluir o item (${habito.title}) ?`,
                        'warning',
                        () => deleteItem(habito.id),
                      )
                    }
                    handleChangeBox={(checkIndex) => handleChangeBox(habito, checkIndex)}
                  />
                </DefaultView>
              ))}
            </HabitsScrollView>
          </HabitsView>

          <DefaultHorizontalView style={{ justifyContent: 'center' }}>
            <GenericButton
              handleFunction={async () =>
                showInfo(
                  'CONFIRMAÇÃO',
                  `Tem certeza que deseja excluir todos os hábitos cadastrados (${habits.length}) ?`,
                  'warning',
                  async () => await deleteAll(),
                )
              }
              icon="plus-circle"
              iconColor={THEME.COLORS.GOALS}
              iconSize={24}
              text="Excluir tudo"
              height={RFPercentage(5)}
              width={RFPercentage(20)}
              borderRadius={5}
              txtColor={THEME.COLORS.GOALS}
              fontFamily={THEME.FONTS.BOLD}
            />

            <GenericButton
              handleFunction={changeDisplayForm}
              icon="plus-circle"
              iconColor={THEME.COLORS.SUCCESS}
              iconSize={24}
              text="Novo Hábito"
              height={RFPercentage(5)}
              width={RFPercentage(20)}
              borderRadius={5}
              txtColor={THEME.COLORS.SUCCESS}
              fontFamily={THEME.FONTS.BOLD}
            />
          </DefaultHorizontalView>
        </CenterView>
      )}

      {checkDialog && checkDataOptions && (
        <AlphaBg animation={'fadeIn'}>
          <ChecksDataContainer>
            <CloseView
              onPress={() => {
                closeCheckOptions();
              }}
            >
              <Feather name="x-circle" size={RFPercentage(4)} color={THEME.COLORS.TEXT} />
            </CloseView>
            <ChecksDataHeader>
              <ChecksDataTitle>ESCOLHA A DATA PARA CONCLUIR A TAREFA!</ChecksDataTitle>
            </ChecksDataHeader>
            <ChecksDataBody>
              <CheckName>{checkDataOptions.title}</CheckName>
              <ChecksDataScroll>
                {checkDataOptions.items.map((item, i) => (
                  <ChecksOptionView
                    key={i}
                    style={{ backgroundColor: i % 2 == 0 ? THEME.COLORS.PRIMARY600 : null }}
                  >
                    <ChecksDataOption
                      style={{ color: i % 2 == 0 ? THEME.COLORS.PRIMARY900 : THEME.COLORS.TEXT }}
                    >
                      {i + 1 + ' - ' + formatDateBR(item.date)}
                    </ChecksDataOption>
                    <Feather
                      onPress={() =>
                        habitActions.toggleFromHabits(
                          checkDialog.habitId,
                          checkDialog.taskId,
                          item.date,
                        )
                      }
                      name={item.done ? 'x-square' : 'square'}
                      size={RFPercentage(2.6)}
                      color={item.done ? THEME.COLORS.TEXT : THEME.COLORS.ALERT900}
                    />
                  </ChecksOptionView>
                ))}
              </ChecksDataScroll>
            </ChecksDataBody>
          </ChecksDataContainer>
        </AlphaBg>
      )}

      {formDisplay && (
        <HabitsForm
          // os botoes passam o evento do toque: so texto conta como edicao
          id={typeof editId === 'string' ? editId : undefined}
          hideForm={changeDisplayForm}
          showMessage={(title, msg, type, yes, closeOnEnd) =>
            showInfo(title, msg, type, yes, closeOnEnd)
          }
          handleDelete={(id) => deleteItem(id)}
        />
      )}

      {modal.current && (
        <ModalMessage
          hide={modal.hide}
          yes={modal.current.yes}
          title={modal.current.title}
          message={modal.current.message}
          type={modal.current.type}
          closeOnEnd={modal.current.closeOnEnd}
        />
      )}
    </RootView>
  );
}
