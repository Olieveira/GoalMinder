import { Button, BtnText } from './styles';
import { Feather } from '@expo/vector-icons';

/**
 * Retorna um botão genérico com as informações passadas por parâmetro.
 *
 * @param {object} props
 * @param {number} [props.width] Largura do botão.
 * @param {number} [props.height] Altura do botão.
 * @param {string | false} [props.icon] Nome do ícone (Feather) exibido ao lado do texto.
 * @param {string} [props.iconColor] Cor do ícone.
 * @param {number} [props.iconSize] Tamanho do ícone.
 * @param {string} [props.text] Texto do botão.
 * @param {string} [props.backgroundColor] Cor do botão.
 * @param {string} [props.txtColor] Cor do texto do botão.
 * @param {number} [props.borderWidth] Largura da borda do botão.
 * @param {number} [props.borderRadius] Curvatura da borda.
 * @param {string} [props.borderColor] Cor da borda.
 * @param {number} [props.fontSize] Tamanho da fonte do texto do botão.
 * @param {string} [props.fontFamily] Fonte do texto do botão.
 * @param {(event?: unknown) => unknown} [props.handleFunction] Chamada ao pressionar o botão.
 * @param {'flex' | 'none'} [props.display] Visibilidade do botão.
 * @param {boolean} [props.borders] Sem uso (mantido pelas chamadas existentes).
 *
 * @returns {JSX.Element} Componente de função.
 *
 */
export default function GenericButton({
  width,
  height,
  icon,
  iconColor,
  iconSize,
  text,
  backgroundColor,
  txtColor,
  borderWidth,
  borderRadius,
  borderColor,
  fontSize,
  fontFamily,
  handleFunction,
  display,
}) {
  return (
    <Button
      onPress={handleFunction}
      style={{
        backgroundColor,
        borderWidth,
        borderRadius,
        borderColor,
        width,
        height,
        display,
      }}
    >
      <Feather
        style={{
          display: icon != undefined ? 'flex' : 'none',
          marginRight: text != undefined ? 5 : null,
        }}
        name={icon}
        color={iconColor}
        size={iconSize != undefined ? iconSize : 20}
      />
      <BtnText
        style={{
          display: text != undefined ? 'flex' : 'none',
          color: txtColor,
          fontSize,
          fontFamily,
        }}
      >
        {text}
      </BtnText>
    </Button>
  );
}
