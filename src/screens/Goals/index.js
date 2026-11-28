import { useEffect } from 'react';
import {
  Bg,
  Clouds,
  CenterAdvice,
  TitleAdvice,
  GoalView,
  GoalsScrollView,
  GoalHorizontalView,
  ViewAnimated,
  IndicatorsView,
  DataText,
  Frame,
  IndicatorHeader,
  HeaderIndicatorTitle,
  IndicatorFrame,
  EditButton,
  NoneView,
  NoneText,
  GoalHeaderView,
  NoneDescription,
} from './styles';
import { Keyboard, View, Text } from 'react-native';
import cloudsBg from '../../assets/cloudsBg.png';
import CircleAdd from '../../components/Buttons/CircleAdd';
import { useNavigation, useRouter } from 'expo-router';
import { useGoals } from '../../hooks/useAppData';
import { formatDateBR } from '../../domain/dates';
import { useGoalActions } from '../../hooks/useGoalActions';
import { MESSAGES } from '../../domain/messages';
import { useFlashMessage, useMessageModal } from '../../hooks/useMessageModal';
import { Feather } from '@expo/vector-icons';
import { RFPercentage } from 'react-native-responsive-fontsize';
import THEME from '../../theme';
import GenericButton from '../../components/Buttons/Generic';
import ModalMessage from '../../components/ModalMessage';
import { LayoutAnimation } from 'react-native';

/**
 * Tela de metas
 */
export default function Goals() {
  const navigation = useNavigation();
  // metas cadastradas
  const goals = useGoals();
  const goalActions = useGoalActions();
  // o formulario abre como rota modal
  const router = useRouter();

  // Componente de exibição de mensagens
  const modal = useMessageModal();
  const { hide: hideModal, show: showModal } = modal;

  // mensagem deixada pelo formulario ao fechar (sucesso, exclusão)
  useFlashMessage(showModal);

  // restaura os estados quando a tela é desfocada
  useEffect(() => {
    const reset = navigation.addListener('blur', () => {
      hideModal();
    });

    return reset;
  }, [navigation, hideModal]);

  /**
   * Exclui todas as metas e desvincula os hábitos.
   */
  async function deleteAll() {
    // animação
    LayoutAnimation.configureNext({
      duration: 300,
      update: {
        type: LayoutAnimation.Types.easeInEaseOut,
      },
    });

    await goalActions.removeAll();

    // a mensagem de sucesso substitui a de confirmação (o modal remonta pela key)
    modal.show(MESSAGES.goalsDeletedAll);
  }

  /**
   * Exibe uma mensagem no centro da tela.
   *
   * @param {string} title Título da mensagem.
   * @param {string} message Mensagem central.
   * @param {string} type Tipo da mensagem: "info" | "success" | "warning."
   * @param {function} yes Função executada ao confirmar a mensagem.
   */
  function showInfo(title, message, type, yes) {
    modal.show({ title, message, type }, { yes });
  }

  /**
   * Abre o formulário de metas: edição quando recebe o id, cadastro quando não.
   *
   * @param {string} [id] - Id do item passado ao clicar no botão de editar.
   */
  function handleShowForm(id) {
    // o botao + passa o evento do toque: so texto conta como edicao
    if (typeof id === 'string') router.push(`/goal/${id}`);
    else router.push('/goal/new');
  }

  /**
   * Verifica a quantidade de itens no state dos elementos a serem renderizados e define a tela a ser exibida
   *
   * @returns {JSX.Element}
   */
  function currentUserView() {
    // se tiver alguma meta cadastrada e o formulário não estiver sendo exibido
    if (goals.length > 0) {
      return (
        <View>
          <GoalHeaderView>
            <Feather name="target" size={RFPercentage(4)} color={THEME.COLORS.PRIMARY800} />
            <TitleAdvice>METAS</TitleAdvice>
          </GoalHeaderView>
          {goals.map((item) => (
            <GoalView key={item.id} animation="fadeInDown" duration={500}>
              <Frame>
                <IndicatorHeader>
                  <Feather
                    style={{
                      marginRight: RFPercentage(1),
                      borderRightColor: THEME.COLORS.BACKGROUND,
                      borderRightWidth: 2,
                      borderBottomRightRadius: 5,
                      paddingRight: RFPercentage(1),
                    }}
                    name="target"
                    size={25}
                    color={THEME.COLORS.BACKGROUND}
                  />
                  <HeaderIndicatorTitle>{item.title.toUpperCase()}</HeaderIndicatorTitle>
                  <EditButton onPress={() => handleShowForm(item.id)}>
                    <Feather
                      style={{
                        marginLeft: RFPercentage(1),
                        borderLeftColor: THEME.COLORS.BACKGROUND,
                        borderLeftWidth: 1.3,
                        paddingLeft: RFPercentage(1),
                      }}
                      name="edit"
                      size={25}
                      color={THEME.COLORS.BACKGROUND}
                    />
                  </EditButton>
                </IndicatorHeader>
                <GoalHorizontalView>
                  <GoalView>
                    <Feather
                      style={{ marginRight: RFPercentage(1.2) }}
                      name="calendar"
                      size={RFPercentage(3.5)}
                      color={THEME.COLORS.BACKGROUND}
                    />
                    <DataText>{formatDateBR(item.createdAt)}</DataText>
                  </GoalView>
                  <GoalView>
                    <Feather
                      style={{ marginRight: RFPercentage(1.2) }}
                      name="clock"
                      size={RFPercentage(3.5)}
                      color={THEME.COLORS.BACKGROUND}
                    />
                    <DataText>{item.deadline}</DataText>
                  </GoalView>
                </GoalHorizontalView>
                <GoalView>
                  <Feather
                    style={{ marginRight: RFPercentage(1.2) }}
                    name="flag"
                    size={RFPercentage(3)}
                    color={THEME.COLORS.BACKGROUND}
                  />
                  <IndicatorsView>
                    {item.indicators.map((indicator, index) => (
                      <IndicatorFrame key={`ind${index}`}>
                        <DataText>{indicator}</DataText>
                      </IndicatorFrame>
                    ))}
                  </IndicatorsView>
                </GoalView>
              </Frame>
            </GoalView>
          ))}
        </View>
      );
    } else {
      // Se não haver nenhuma meta cadastrada
      return (
        <View>
          <GoalHeaderView>
            <Feather name="target" size={RFPercentage(4)} color={THEME.COLORS.PRIMARY800} />
            <TitleAdvice>METAS</TitleAdvice>
          </GoalHeaderView>
          <NoneView>
            <Feather
              name="info"
              size={RFPercentage(5)}
              color={THEME.COLORS.PRIMARY900}
              style={{ marginBottom: RFPercentage(1) }}
            />
            <NoneText animation={'fadeInDown'} delay={300}>
              Nenhum registro encontrado!
            </NoneText>
            <NoneDescription animation={'fadeInRight'} delay={1000}>
              Dê vida aos seus sonhos estabelecendo metas realistas e mensuráveis!
            </NoneDescription>
          </NoneView>
        </View>
      );
    }
  }

  return (
    <Bg>
      <Clouds
        onPress={Keyboard.dismiss}
        source={cloudsBg}
        resizeMode="center"
        iterationCount={'infinite'}
        duration={30000}
        direction={'alternate-reverse'}
        animation={'pulse'}
      />

      <CenterAdvice animation={'fadeIn'} duration={1000} delay={300}>
        <GoalsScrollView>{currentUserView()}</GoalsScrollView>

        <ViewAnimated
          animation={'tada'}
          iterationCount="infinite"
          duration={1000}
          iterationDelay={800}
        >
          <CircleAdd AddFunction={handleShowForm} />
        </ViewAnimated>

        {goals.length > 0 && (
          <GoalView
            animation={'fadeIn'}
            delay={250}
            style={{
              display: goals.length <= 0 ? 'none' : 'flex',
              marginTop: RFPercentage(0.2),
            }}
          >
            <GenericButton
              backgroundColor={THEME.COLORS.GOALS}
              icon="x-octagon"
              iconColor={THEME.COLORS.TEXT}
              text="EXCLUIR TUDO"
              txtColor={THEME.COLORS.TEXT}
              width={RFPercentage(23)}
              height={RFPercentage(6)}
              handleFunction={() => {
                showInfo(
                  'CONFIRMAÇÃO',
                  `Deseja excluir todas as metas cadastradas? (${goals.length})`,
                  'warning',
                  () => deleteAll(),
                );
              }}
              fontFamily={THEME.FONTS.MEDIUM}
              borderRadius={5}
            />
          </GoalView>
        )}
      </CenterAdvice>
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
    </Bg>
  );
}
