import { render, screen, userEvent } from '@ng-native/testing';
import { describe, expect, it, vi } from 'vitest';
import { EssiMobileButton } from './essi-mobile-button.component';

describe('EssiMobileButton', () => {
  it('renderiza la etiqueta y emite pressed cuando esta habilitado', async () => {
    const onPressed = vi.fn();
    await render(EssiMobileButton, {
      inputs: { label: 'Continuar' },
      on: { pressed: onPressed },
    });

    await userEvent.setup().press(screen.getByRole('button', { name: 'Continuar' }));
    expect(onPressed).toHaveBeenCalledTimes(1);
  });

  it('no emite pressed cuando disabled es true', async () => {
    const onPressed = vi.fn();
    await render(EssiMobileButton, {
      inputs: { label: 'Bloqueado', disabled: true },
      on: { pressed: onPressed },
    });

    await userEvent.setup().press(screen.getByRole('button', { name: 'Bloqueado' }));
    expect(onPressed).not.toHaveBeenCalled();
  });
});
