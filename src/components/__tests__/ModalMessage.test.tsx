import { fireEvent, render, screen } from '@testing-library/react-native';

import THEME from '../../theme';
import ModalMessage, { messageTypeStyle } from '../ModalMessage';

// As animacoes do modal usam timers; sem avancar o relogio elas nao rodam.
beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

const base = { hide: jest.fn(), title: 'OPS!', message: 'Texto' };

describe('ModalMessage', () => {
  it('icone e cor seguem o tipo', () => {
    expect(messageTypeStyle('info')).toEqual({ icon: 'info', color: THEME.COLORS.BACKGROUND });
    expect(messageTypeStyle('warning')).toEqual({
      icon: 'alert-circle',
      color: THEME.COLORS.GOALS,
    });
    expect(messageTypeStyle('success')).toEqual({ icon: 'smile', color: THEME.COLORS.SUCCESS });
  });

  it('troca icone e cor quando a mensagem muda com o modal aberto', async () => {
    const view = await render(<ModalMessage {...base} type="warning" />);
    expect(screen.getByText('OPS!')).toHaveStyle({ color: THEME.COLORS.GOALS });

    await view.rerender(<ModalMessage {...base} title="SUCESSO" type="success" />);
    expect(screen.getByText('SUCESSO')).toHaveStyle({ color: THEME.COLORS.SUCCESS });
  });

  it('nao chama no() ao renderizar, so ao tocar em "Não"', async () => {
    const no = jest.fn();
    const yes = jest.fn();
    await render(<ModalMessage {...base} type="warning" yes={yes} no={no} />);
    expect(no).not.toHaveBeenCalled();

    await fireEvent.press(screen.getByText('Não'));
    expect(no).toHaveBeenCalledTimes(1);
    expect(yes).not.toHaveBeenCalled();
  });
});
