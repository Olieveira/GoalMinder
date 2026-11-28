import {
  BgView,
  HorizontalView,
  FrameDataView,
  FrameLabel,
  MultiplyItensView,
  SimpleHorizontalView,
  SimpleView,
  InputTitle,
  OptionView,
  OptionSelectedText,
  OptionText,
  OptionsSection,
  DeleteButton,
} from './styles';
import { Feather } from '@expo/vector-icons';
import THEME from '../../theme';
import { useState } from 'react';
import { LayoutAnimation } from 'react-native';
import { REPEAT_OPTIONS, formRepeatEnabled, formRepeatSelectedLabel } from '../../domain/labels';
import { RFPercentage } from 'react-native-responsive-fontsize';

/**
 * Retorna o componente para exibição dos checkBox's
 *
 * @param {string} placeholder Placeholder do titulo da atividade.
 *
 * @param {object} item Objeto contendo todas informações do checkBox.
 *
 * @param {function} onChangeText Função chamada ao alterar texto do input do titulo da atividade.
 *
 * @param {function} onSelectValue Função chamada ao selecionar opção da lista de opções de repetição da atividade.
 *
 * @param {function} onDeleteCheck Função chamada ao pressionar botão de exclusão do checkBox.
 *
 * @returns {JSX.Element}
 */
export default function ShowChecks({
  placeholder,
  item,
  onChangeText,
  onSelectValue,
  onDeleteCheck,
}) {
  // chave "Repetições" ligada/desligada (ligada quando a tarefa repete)
  const [repeat, setRepeat] = useState(() => formRepeatEnabled(item.repeat));

  // states que armazenam se as opções de repetição esta expandida e se possui alguma selecionada.
  const [showingOptionsRepeat, setShowingOptionsRepeat] = useState(false);
  const [selectedValueRepeat, setSelectedValueRepeat] = useState(() =>
    formRepeatSelectedLabel(item.repeat),
  );

  // define se o display do check esta expandido ou não
  const [expandChecksDisplay, setExpandCheckDisplay] = useState(false);

  /**
   * Handle chamda quando uma opção da lista de opções é selecionada.
   *
   * @param {{ value: string, label: string }} option opção selecionada
   */
  function handleSelectValue(option) {
    if (option !== undefined) {
      setSelectedValueRepeat(option.label);
      onSelectValue(option.value);
      setShowingOptionsRepeat(!showingOptionsRepeat);
    }
  }

  /**
   * Expande a view da atividade e exibe a ListBox da repetição da atividade.
   *
   * @param {string} opt Indica qual das opções serão expandidas. ['repeat']
   *
   */
  function handleExpandList(opt) {
    // animação
    LayoutAnimation.configureNext({
      duration: 500,
      update: {
        type: LayoutAnimation.Types.easeInEaseOut,
      },
    });

    if (opt == 'repeat') {
      setRepeat(!repeat);
      setSelectedValueRepeat('Selecione');
      onSelectValue('once');
      setShowingOptionsRepeat(false);
    }
  }

  /**
   * Expande as opções do listBox de repetição
   *
   * @param {string} opt Indica qual das opções serão expandidas. ['repeat']
   *
   */
  function handleExpandOptions(opt) {
    // animação
    LayoutAnimation.configureNext({
      duration: 300,
      update: {
        type: LayoutAnimation.Types.easeInEaseOut,
      },
    });

    if (opt == 'repeat') {
      setShowingOptionsRepeat(!showingOptionsRepeat);
    }
  }

  /**
   * Expande a view do CheckBox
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
    <BgView>
      <HorizontalView>
        <FrameDataView>
          <HorizontalView>
            <Feather name="check-square" size={20} color={THEME.COLORS.ALERT900} />

            <InputTitle
              multiline={true}
              placeholder={placeholder}
              value={item.title}
              onChangeText={onChangeText}
            />
            <Feather
              testID="task-expand"
              name={expandChecksDisplay ? 'chevrons-up' : 'chevrons-down'}
              size={24}
              color={THEME.COLORS.ALERT900}
              onPress={handleExpandChecks}
            />
          </HorizontalView>
          {expandChecksDisplay && (
            <MultiplyItensView animation={'fadeIn'}>
              <SimpleView>
                <SimpleHorizontalView>
                  <Feather
                    name={repeat ? 'repeat' : 'shuffle'}
                    size={20}
                    color={THEME.COLORS.ALERT900}
                  />
                  <FrameLabel>Repetições</FrameLabel>
                </SimpleHorizontalView>
                <Feather
                  name={repeat ? 'toggle-right' : 'toggle-left'}
                  size={25}
                  color={repeat ? THEME.COLORS.SUCCESS : THEME.COLORS.GOALS}
                  onPress={() => handleExpandList('repeat')}
                />

                {repeat && (
                  <OptionsSection animation={'fadeIn'} delay={100}>
                    <SimpleHorizontalView>
                      <OptionSelectedText>{selectedValueRepeat}</OptionSelectedText>
                      <Feather
                        name={showingOptionsRepeat ? 'chevrons-up' : 'chevrons-down'}
                        size={24}
                        color={THEME.COLORS.ALERT900}
                        onPress={() => handleExpandOptions('repeat')}
                      />
                    </SimpleHorizontalView>
                    {showingOptionsRepeat && (
                      <OptionView animation={'fadeIn'} delay={80}>
                        {REPEAT_OPTIONS.map((option) => (
                          <OptionText key={option.value} onPress={() => handleSelectValue(option)}>
                            {option.label}
                          </OptionText>
                        ))}
                      </OptionView>
                    )}
                  </OptionsSection>
                )}
              </SimpleView>
            </MultiplyItensView>
          )}
        </FrameDataView>
      </HorizontalView>

      <DeleteButton testID="task-delete" onPress={onDeleteCheck}>
        <Feather name="x-circle" size={RFPercentage(3.5)} color={THEME.COLORS.TEXT} />
      </DeleteButton>
    </BgView>
  );
}
