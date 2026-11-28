import {
  BgView,
  HorizontalView,
  FrameDataView,
  FrameLabel,
  HeaderLabel,
  MultiplyItensView,
  SimpleHorizontalView,
  SimpleView,
  CheckValues,
  CheckHeaders,
  CheckVerticalView,
  CheckHorizontalView,
  EditButton,
  DeleteButton,
  MarkCheckView,
} from './styles';
import { Feather } from '@expo/vector-icons';
import THEME from '../../theme';
import { useEffect, useState } from 'react';
import { LayoutAnimation } from 'react-native';
import { useLinkedGoals } from '../../hooks/useActivities';
import { formatCreatedAtLegacy } from '../../domain/dates';
import { hasRepeat, repeatLabel } from '../../domain/labels';
import { isTaskUpToDate } from '../../domain/recurrence';
import { RFPercentage } from 'react-native-responsive-fontsize';
import { View } from 'react-native-animatable';
import { useNavigation } from 'expo-router';

/**
 * Retorna componente para exibição do hábitos
 *
 * @param {object} item Objeto contendo o hábito e suas informações
 *
 * @param {function} handleEdit Function chamada ao clicar no icone de edição
 *
 * @param {function} handleDelete Function chamada ao clicar no botão de exclusão
 *
 * @param {function} handleChangeBox Function chamada ao marcar um checkBox.
 *
 * @param {Date} now Data atual (a caixinha mostra se a tarefa esta em dia).
 *
 * @returns {JSX.Element}
 */
export default function ShowHabits({ item, handleEdit, handleDelete, handleChangeBox, now }) {
  const [expandGoalsDisplay, setExpandGoalsDisplay] = useState(false);
  const [expandChecksDisplay, setExpandCheckDisplay] = useState(false);

  const linkedGoals = useLinkedGoals(item); // metas vinculadas

  const navigation = useNavigation();

  // Fecha as views expansivas quando a tela é focada
  useEffect(() => {
    const reset = navigation.addListener('focus', () => {
      setExpandCheckDisplay(false);
      setExpandGoalsDisplay(false);
    });

    return reset;
  }, [navigation]);

  /**
   * Expande a view das metas vinculadas
   */
  function handleExpandGoals() {
    LayoutAnimation.configureNext({
      duration: 300,
      update: {
        type: LayoutAnimation.Types.easeInEaseOut,
      },
    });

    setExpandGoalsDisplay(!expandGoalsDisplay);
  }

  /**
   * Expande a view dos checkList's
   */
  function handleExpandChecks() {
    LayoutAnimation.configureNext({
      duration: 300,
      update: {
        type: LayoutAnimation.Types.easeInEaseOut,
      },
    });

    setExpandCheckDisplay(!expandChecksDisplay);
  }

  return (
    <View animation={'fadeIn'}>
      <EditButton onPress={handleEdit}>
        <Feather name="edit" size={17} color={THEME.COLORS.ALERT900} />
      </EditButton>
      <DeleteButton onPress={handleDelete}>
        <Feather name="x-octagon" size={17} color={THEME.COLORS.ALERT900} />
      </DeleteButton>

      <BgView>
        <HorizontalView>
          <FrameDataView>
            <HorizontalView style={{ justifyContent: 'center' }}>
              <FrameLabel>{item.title}</FrameLabel>
            </HorizontalView>
          </FrameDataView>
        </HorizontalView>

        {linkedGoals.length > 0 && (
          <HorizontalView>
            <FrameDataView
              style={{
                paddingTop: expandGoalsDisplay ? null : RFPercentage(0.5),
              }}
            >
              <HorizontalView
                style={{
                  backgroundColor: expandGoalsDisplay ? THEME.COLORS.PRIMARY900 : null,
                }}
              >
                <Feather name="paperclip" size={20} color={THEME.COLORS.ALERT900} />
                <FrameLabel>Metas vinculadas</FrameLabel>
                <Feather
                  name={expandGoalsDisplay ? 'chevrons-up' : 'chevrons-down'}
                  size={24}
                  color={THEME.COLORS.ALERT900}
                  onPress={handleExpandGoals}
                />
              </HorizontalView>

              {expandGoalsDisplay &&
                linkedGoals.map((item, index) => (
                  <MultiplyItensView key={index} animation={'fadeIn'}>
                    <SimpleView
                      style={{
                        marginBottom: RFPercentage(2.5),
                        marginHorizontal: RFPercentage(0.5),
                      }}
                    >
                      <Feather name="target" size={20} color={THEME.COLORS.ALERT900} />
                      <FrameLabel>{item.title}</FrameLabel>
                    </SimpleView>

                    <SimpleHorizontalView
                      style={{
                        borderStyle: 'solid',
                        borderTopColor: THEME.COLORS.PRIMARY800,
                        borderTopWidth: 3,
                        paddingHorizontal: RFPercentage(1),
                        paddingTop: RFPercentage(1),
                      }}
                    >
                      <SimpleView>
                        <Feather name="watch" size={20} color={THEME.COLORS.ALERT900} />
                        <FrameLabel>{item.deadline}</FrameLabel>
                      </SimpleView>
                      <SimpleView>
                        <Feather name="calendar" size={20} color={THEME.COLORS.ALERT900} />
                        <FrameLabel>{formatCreatedAtLegacy(item.createdAt)}</FrameLabel>
                      </SimpleView>
                    </SimpleHorizontalView>
                  </MultiplyItensView>
                ))}
            </FrameDataView>
          </HorizontalView>
        )}

        {item.tasks.length > 0 && (
          <HorizontalView>
            <FrameDataView
              style={{
                paddingTop: expandChecksDisplay ? null : RFPercentage(0.5),
                borderBottomRightRadius: 10,
                borderBottomLeftRadius: 10,
              }}
            >
              <HorizontalView
                style={{
                  backgroundColor: expandChecksDisplay ? THEME.COLORS.PRIMARY900 : null,
                }}
              >
                <Feather name="check-square" size={20} color={THEME.COLORS.ALERT900} />

                <FrameLabel>checklists</FrameLabel>

                <Feather
                  name={expandChecksDisplay ? 'chevrons-up' : 'chevrons-down'}
                  size={24}
                  color={THEME.COLORS.ALERT900}
                  onPress={handleExpandChecks}
                />
              </HorizontalView>
              {expandChecksDisplay &&
                item.tasks.map((check, index) => (
                  <CheckValues key={index} animation={'fadeIn'}>
                    <CheckHeaders>
                      <HeaderLabel>{check.title}</HeaderLabel>

                      <MarkCheckView onPress={() => handleChangeBox(index)}>
                        <SimpleView
                          animation={'jello'}
                          iterationCount={'infinite'}
                          duration={800}
                          iterationDelay={1500}
                        >
                          <Feather
                            name={isTaskUpToDate(check, now) ? 'check-square' : 'square'}
                            size={20}
                            color={THEME.COLORS.ALERT900}
                          />
                        </SimpleView>
                      </MarkCheckView>
                    </CheckHeaders>

                    <CheckHorizontalView>
                      <CheckVerticalView>
                        <HeaderLabel>{repeatLabel(check.repeat)}</HeaderLabel>
                        <Feather
                          name={hasRepeat(check.repeat) ? 'repeat' : 'shuffle'}
                          size={20}
                          color={THEME.COLORS.ALERT900}
                        />
                      </CheckVerticalView>
                    </CheckHorizontalView>
                  </CheckValues>
                ))}
            </FrameDataView>
          </HorizontalView>
        )}
      </BgView>
    </View>
  );
}
