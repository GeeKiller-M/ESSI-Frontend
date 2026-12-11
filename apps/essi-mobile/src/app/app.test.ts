import { render, screen, userEvent } from '@ng-native/testing';
import { expect, test, vi } from 'vitest';
import { App } from './app.ts';

vi.mock('@essi/env', () => ({
  ESSI_ENV: {
    appName: 'ESSI Mobile Test',
    envMode: 'test',
    tokenAuthExpirationMin: 60,
    tokenRenewBufferMin: 5,
    oauth: {
      clientUser: '',
      clientSecret: '',
    },
    micros: {
      maestras: '/essi-maestras-api',
      admision: '/essi-admisioncitas-api',
      consultaExterna: '/essi-consultaexterna-api',
      hospitalizacion: '/essi-hospitalizacion-api',
      farmacia: '/essi-farmacia-api',
      ayudaDx: '/essi-ayudadx-api',
      emergencia: '/essi-emergencia-api',
      integracion: '/essi-integracion-api',
      storage: 'https://storage.example.test',
    },
  },
}));

test('renderiza base movil con paleta compartida e incrementa verificacion', async () => {
  await render(App);

  expect(screen.getByText('ESSI Mobile Test')).toBeTruthy();
  await userEvent.setup().press(screen.getByRole('button', { name: 'Verificacion activa (0)' }));
  expect(screen.getByRole('button', { name: 'Verificacion activa (1)' })).toBeTruthy();
});
