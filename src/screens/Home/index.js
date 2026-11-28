import {
  MainContainer,
  Title,
  StatusBar,
  StartView,
  TitleContainer,
  MainImage,
  Text,
  CenterView,
  CenterTitle,
  CenterGroup,
  DefaultView,
  ChecksBg,
  CheckFrame,
  DatesFrame,
  DatesHeader,
  DatesTitle,
  IconAnimationLoop,
  CheckHeader,
  TitleHeaderCheck,
  ChecksScroll,
  ParentChecksView,
  IconShakeLoop,
  GroupHabitsView,
  GroupHabitsHeader,
  GroupCheckTitle,
  GroupCheckHeader,
  GroupHabitsBody,
  GroupCheckView,
  GroupHabitsTitle,
  GroupCheckBody,
  GroupCheckHorizontalView,
  InfoCheckBody,
  GroupCheckParentView,
  GroupCheckDataInfo,
  Line,
  HeaderTable,
  HeaderTableText,
  TouchableDefault,
  NoneCheckView,
  NoneCheckMessage,
  NoneCheckTitle,
  NoneCheckIconView,
  TitleContainerHeader,
  RightHeaderIconView,
  RightBodyIconView,
  CenterHeader,
  CenterBody,
  TextBody,
  RightHeaderIconAnimation,
} from './styles';
import { useEffect } from 'react';
import THEME from '../../theme';
import { useNavigation, useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import bg from '../../assets/background.png';
import { RFPercentage } from 'react-native-responsive-fontsize';
import { useActivities } from '../../hooks/useActivities';
import { useHabits } from '../../hooks/useAppData';
import { homeShowsWelcome } from '../../domain/recurrence';
import { useFocusNow } from '../../hooks/useFocusNow';
import { useHabitActions } from '../../hooks/useHabitActions';
import { formatDateBR } from '../../domain/dates';
import { repeatLabel } from '../../domain/labels';
import { lateCountLabel, skipLateConfirmation } from '../../domain/messages';
import { useMessageModal } from '../../hooks/useMessageModal';
import ModalMessage from '../../components/ModalMessage';
import BackupShortcut from '../../components/BackupShortcut';
import { useState } from 'react';
import { LayoutAnimation } from 'react-native';

export default function Home() {
  // data atual, renovada a cada foco: as atividades sao recalculadas a partir dela
  const now = useFocusNow();
  // atividades atrasadas e pendentes, agrupadas por habito e tarefa
  const { late: checksLate, pending: checksToday } = useActivities(now);
  // boas-vindas só sem nenhum hábito; com hábitos mostra as atividades (mesmo vazias)
  const showWelcome = homeShowsWelcome(useHabits());
  const { toggleMark, skipLate } = useHabitActions();
  // confirmação de pular atrasadas
  const modal = useMessageModal();
  const { hide: hideModal } = modal;
  const [showing, setShowing] = useState();
  // states para controlar a expansão dos componentes
  const [latesShowing, setLatesShowing] = useState([-1, -1]);
  const [pendingShowing, setPendingShowing] = useState([-1, -1]);
  // navegação entre telas
  const navigation = useNavigation();
  const router = useRouter();

  // restaura os states quando é desfocada
  useEffect(() => {
    const reset = navigation.addListener('blur', () => {
      hideModal();
      setShowing(undefined);
      setLatesShowing([-1, -1]);
      setPendingShowing([-1, -1]);
    });

    return reset;
  }, [navigation, hideModal]);

  /**
   * Define a visibilidade do hábito || check específico.
   *
   * @param {Array} index Array contendo os index's do hábito e/ou check clicado.
   *
   * @returns {void}
   */
  function setShowingPendingChecks(index) {
    // animação
    LayoutAnimation.configureNext({
      duration: 300,
      update: {
        type: 'easeIn',
      },
    });

    if (showing == 'lates') {
      setLatesShowing(index);
    } else if (showing == 'today') {
      setPendingShowing(index);
    }
  }

  /**
   * Altera a visibilidade das views dos checks atrasados e pendentes
   *
   * @param {string} frame 'lates' || 'today' Frame que chamou a função
   *
   */
  function setShowingFrame(frame) {
    // animação
    LayoutAnimation.configureNext({
      duration: 300,
      update: {
        type: 'linear',
      },
    });

    setLatesShowing(-1, -1); // zera a visibilidade dos checks atrasados
    setPendingShowing(-1, -1); // zera a visibilidade dos checks pendentes

    if (frame == 'lates') {
      showing == 'lates' ? setShowing(undefined) : setShowing('lates');
    }
    if (frame == 'today') {
      showing == 'today' ? setShowing(undefined) : setShowing('today');
    }
  }

  /**
   * Pede confirmação e pula as atividades atrasadas da tarefa.
   *
   * @param {object} group Grupo do hábito (habitId).
   * @param {object} checks Tarefa atrasada (taskId, title, olderLate).
   */
  function confirmSkip(group, checks) {
    const { title, message, type } = skipLateConfirmation(checks.title, checks.olderLate + 1);
    modal.show(
      { title, message, type },
      { yes: () => skipLate(group.habitId, checks.taskId), closeOnEnd: true },
    );
  }

  /**
   * Linha da data da tarefa (marcar) e, nas atrasadas, o contador e o botão de pular.
   *
   * @param {object} group Grupo do hábito.
   * @param {object} checks Tarefa (date, olderLate).
   * @param {boolean} isLate Se é a lista de atrasadas.
   */
  function renderOccurrence(group, checks, isLate) {
    return (
      <>
        <GroupCheckParentView style={{ backgroundColor: THEME.COLORS.PRIMARY700 }}>
          <GroupCheckHorizontalView>
            <GroupCheckDataInfo>
              <MaterialIcons name="calendar-today" size={RFPercentage(2.3)} />
              <InfoCheckBody>{formatDateBR(checks.date)}</InfoCheckBody>
            </GroupCheckDataInfo>

            <TouchableDefault
              onPress={() => {
                toggleMark(group.habitId, checks.taskId, checks.date);
              }}
            >
              <MaterialIcons name="crop-square" size={RFPercentage(3)} />
            </TouchableDefault>
          </GroupCheckHorizontalView>
        </GroupCheckParentView>

        {isLate && (
          <GroupCheckParentView>
            <GroupCheckHorizontalView>
              <InfoCheckBody>{lateCountLabel(checks.olderLate + 1)}</InfoCheckBody>
              <TouchableDefault
                style={{ flexDirection: 'row', alignItems: 'center' }}
                onPress={() => confirmSkip(group, checks)}
              >
                <MaterialIcons name="skip-next" size={RFPercentage(3)} />
                <InfoCheckBody>PULAR</InfoCheckBody>
              </TouchableDefault>
            </GroupCheckHorizontalView>
          </GroupCheckParentView>
        )}
      </>
    );
  }

  /** Realiza a navegação entre telas
   *
   * @param {string} href - Rota destino ('/goals' ou '/habits').
   *
   */
  function go(href) {
    router.navigate(href);
  }

  return (
    <MainContainer>
      {showWelcome ? (
        <StartView>
          <StatusBar animated backgroundColor={THEME.COLORS.BACKGROUND} barStyle={'dark-content'} />

          <TitleContainer>
            <TitleContainerHeader>
              <MaterialIcons
                name="star-border"
                size={RFPercentage(3.8)}
                color={THEME.COLORS.ALERT800}
              />
              <Title>GERENCIADOR DE METAS</Title>
            </TitleContainerHeader>
            <Text delay={1500} animation={'fadeInDown'}>
              Estabeleça metas, acompanhe seu progresso e conquiste seus objetivos com facilidade!
            </Text>
          </TitleContainer>

          <CenterGroup>
            <CenterView animation={'fadeInDown'} delay={2300}>
              <CenterHeader onPressOut={() => go('/goals')}>
                <CenterTitle animation={'fadeInDown'} duration={1500} delay={2600}>
                  METAS
                </CenterTitle>
                <RightHeaderIconView>
                  <RightHeaderIconAnimation
                    animation={'bounceIn'}
                    direction={'alternate'}
                    iterationCount={'infinite'}
                  >
                    <MaterialIcons
                      color={THEME.COLORS.PRIMARY900}
                      size={RFPercentage(3.4)}
                      name="fast-forward"
                    />
                  </RightHeaderIconAnimation>
                </RightHeaderIconView>
              </CenterHeader>
              <CenterBody>
                <TextBody>
                  &quot;Se você traçar metas absurdamente altas e falhar, seu fracasso será muito
                  melhor que o sucesso de todos.&quot; - James Cameron
                </TextBody>
                <RightBodyIconView>
                  <MaterialIcons
                    color={THEME.COLORS.ALERT800}
                    size={RFPercentage(3.4)}
                    name="add-task"
                  />
                </RightBodyIconView>
              </CenterBody>
            </CenterView>
            <CenterView animation={'fadeInDown'} delay={2300}>
              <CenterHeader onPressOut={() => go('/habits')}>
                <CenterTitle animation={'fadeInDown'} duration={1500} delay={2600}>
                  HÁBITOS
                </CenterTitle>
                <RightHeaderIconView>
                  <RightHeaderIconAnimation
                    animation={'bounceIn'}
                    direction={'alternate'}
                    iterationCount={'infinite'}
                  >
                    <MaterialIcons
                      color={THEME.COLORS.PRIMARY900}
                      size={RFPercentage(3.4)}
                      name="fast-forward"
                    />
                  </RightHeaderIconAnimation>
                </RightHeaderIconView>
              </CenterHeader>
              <CenterBody>
                <TextBody>
                  &quot;Nós somos o que repetidamente fazemos. A excelência, então, não é um feito,
                  mas um hábito.&quot; - Aristóteles
                </TextBody>
                <RightBodyIconView>
                  <MaterialIcons
                    color={THEME.COLORS.ALERT800}
                    size={RFPercentage(3.4)}
                    name="menu-book"
                  />
                </RightBodyIconView>
              </CenterBody>
            </CenterView>
          </CenterGroup>

          <DefaultView />
        </StartView>
      ) : null}

      {!showWelcome ? (
        <ChecksBg>
          <DatesHeader>
            <IconAnimationLoop
              animation={'rotate'}
              iterationCount="infinite"
              duration={2500}
              iterationDelay={500}
            >
              <MaterialIcons name="star" size={RFPercentage(6)} color={THEME.COLORS.ALERT900} />
            </IconAnimationLoop>
            <DatesTitle>SUAS ATIVIDADES</DatesTitle>
          </DatesHeader>
          <DatesFrame>
            <CheckFrame>
              <CheckHeader onPress={() => setShowingFrame('lates')}>
                <IconShakeLoop
                  animation={'rubberBand'}
                  iterationCount="infinite"
                  duration={2000}
                  iterationDelay={3500}
                >
                  <MaterialIcons
                    name="assignment-late"
                    color={THEME.COLORS.TEXT}
                    size={RFPercentage(4)}
                  />
                </IconShakeLoop>
                <TitleHeaderCheck>ATRASADOS</TitleHeaderCheck>
              </CheckHeader>
              <ParentChecksView
                animation={showing == 'lates' ? 'fadeIn' : null}
                duration={500}
                delay={300}
              >
                <ChecksScroll>
                  {showing == 'lates' &&
                    checksLate.map((item, i) => (
                      <GroupHabitsView key={item.habitId}>
                        <GroupHabitsHeader>
                          <GroupHabitsTitle>{item.habitTitle}</GroupHabitsTitle>
                          <MaterialIcons
                            onPress={() => {
                              latesShowing[0] == i
                                ? setShowingPendingChecks([-1, -1])
                                : setShowingPendingChecks([i, -1]);
                            }}
                            name={latesShowing[0] == i ? 'visibility' : 'visibility-off'}
                            size={RFPercentage(3)}
                            color={THEME.COLORS.TEXT}
                          />
                        </GroupHabitsHeader>
                        {latesShowing[0] == i && (
                          <GroupHabitsBody>
                            {item.tasks.map((checks, index) => (
                              <GroupCheckView key={checks.taskId}>
                                <GroupCheckHeader
                                  onPress={() =>
                                    latesShowing[1] == index
                                      ? setShowingPendingChecks([i, -1])
                                      : setShowingPendingChecks([i, index])
                                  }
                                >
                                  <MaterialIcons
                                    style={{
                                      zIndex: 1000,
                                      borderRadius: 5,
                                    }}
                                    name="crop-square"
                                    size={RFPercentage(3.5)}
                                  />
                                  <GroupCheckTitle>{checks.title}</GroupCheckTitle>
                                  <GroupCheckTitle>{repeatLabel(checks.repeat)}</GroupCheckTitle>
                                </GroupCheckHeader>
                                {latesShowing[1] == index && (
                                  <GroupCheckBody>
                                    <HeaderTable>
                                      <HeaderTableText>DATA</HeaderTableText>
                                      <HeaderTableText>FEITO</HeaderTableText>
                                    </HeaderTable>

                                    {renderOccurrence(item, checks, true)}
                                  </GroupCheckBody>
                                )}

                                <Line />
                              </GroupCheckView>
                            ))}
                          </GroupHabitsBody>
                        )}
                      </GroupHabitsView>
                    ))}

                  {showing == 'lates' && checksLate.length <= 0 && (
                    <DefaultView>
                      <NoneCheckView>
                        <NoneCheckIconView>
                          <MaterialIcons
                            name="military-tech"
                            size={RFPercentage(8)}
                            color={THEME.COLORS.ALERT900}
                          />
                        </NoneCheckIconView>
                        <DefaultView>
                          <NoneCheckTitle animation={'fadeInDown'} delay={200} duration={850}>
                            Parabéns!
                          </NoneCheckTitle>
                          <NoneCheckMessage animation={'fadeInDown'} delay={900} duration={850}>
                            Você não tem nenhuma atividade atrasada!
                          </NoneCheckMessage>
                        </DefaultView>
                      </NoneCheckView>
                    </DefaultView>
                  )}
                </ChecksScroll>
              </ParentChecksView>
            </CheckFrame>

            <CheckFrame>
              <CheckHeader onPress={() => setShowingFrame('today')}>
                <IconShakeLoop
                  animation={'rubberBand'}
                  iterationCount="infinite"
                  duration={2000}
                  iterationDelay={3500}
                >
                  <MaterialIcons
                    name="assignment"
                    color={THEME.COLORS.TEXT}
                    size={RFPercentage(4)}
                  />
                </IconShakeLoop>
                <TitleHeaderCheck>PENDENTES</TitleHeaderCheck>
              </CheckHeader>
              <ParentChecksView
                animation={showing == 'today' ? 'fadeIn' : null}
                duration={500}
                delay={300}
              >
                <ChecksScroll>
                  {showing == 'today' &&
                    checksToday.map((item, i) => (
                      <GroupHabitsView key={item.habitId}>
                        <GroupHabitsHeader>
                          <GroupHabitsTitle>{item.habitTitle}</GroupHabitsTitle>
                          <MaterialIcons
                            onPress={() => {
                              pendingShowing[0] == i
                                ? setShowingPendingChecks([-1, -1])
                                : setShowingPendingChecks([i, -1]);
                            }}
                            name={pendingShowing[0] == i ? 'visibility' : 'visibility-off'}
                            size={RFPercentage(3)}
                            color={THEME.COLORS.TEXT}
                          />
                        </GroupHabitsHeader>
                        {pendingShowing[0] == i && (
                          <GroupHabitsBody>
                            {item.tasks.map((checks, index) => (
                              <GroupCheckView key={checks.taskId}>
                                <GroupCheckHeader
                                  onPress={() =>
                                    pendingShowing[1] == index
                                      ? setShowingPendingChecks([i, -1])
                                      : setShowingPendingChecks([i, index])
                                  }
                                >
                                  <MaterialIcons
                                    style={{
                                      zIndex: 1000,
                                      borderRadius: 5,
                                    }}
                                    name="crop-square"
                                    size={RFPercentage(3.5)}
                                  />
                                  <GroupCheckTitle>{checks.title}</GroupCheckTitle>
                                  <GroupCheckTitle>{repeatLabel(checks.repeat)}</GroupCheckTitle>
                                </GroupCheckHeader>
                                {pendingShowing[1] == index && (
                                  <GroupCheckBody>
                                    <HeaderTable>
                                      <HeaderTableText>DATA</HeaderTableText>
                                      <HeaderTableText>FEITO</HeaderTableText>
                                    </HeaderTable>

                                    {renderOccurrence(item, checks, false)}
                                  </GroupCheckBody>
                                )}

                                <Line />
                              </GroupCheckView>
                            ))}
                          </GroupHabitsBody>
                        )}
                      </GroupHabitsView>
                    ))}

                  {showing == 'today' && checksToday.length <= 0 && (
                    <DefaultView>
                      <NoneCheckView>
                        <NoneCheckIconView>
                          <MaterialIcons
                            name="done-all"
                            size={RFPercentage(8)}
                            color={THEME.COLORS.ALERT900}
                          />
                        </NoneCheckIconView>
                        <DefaultView>
                          <NoneCheckTitle animation={'fadeInDown'} delay={200} duration={850}>
                            Nenhuma pendência!
                          </NoneCheckTitle>
                          <NoneCheckMessage animation={'fadeInDown'} delay={900} duration={850}>
                            Crie novas tarefas cadastrando novos Hábitos ou edite os existentes!
                          </NoneCheckMessage>
                        </DefaultView>
                      </NoneCheckView>
                    </DefaultView>
                  )}
                </ChecksScroll>
              </ParentChecksView>
            </CheckFrame>
          </DatesFrame>
        </ChecksBg>
      ) : null}

      <BackupShortcut />

      {modal.current && (
        <ModalMessage
          key={modal.current.id}
          hide={modal.hide}
          yes={modal.current.yes}
          title={modal.current.title}
          message={modal.current.message}
          type={modal.current.type}
          closeOnEnd={modal.current.closeOnEnd}
        />
      )}

      <MainImage
        animation={'fadeInUpBig'}
        direction={'normal'}
        duration={1850}
        delay={500}
        source={bg}
        resizeMode="center"
      />
    </MainContainer>
  );
}
