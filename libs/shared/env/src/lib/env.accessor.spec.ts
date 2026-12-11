import { describe, expect, it } from 'vitest';
import { getAllServiceBaseUrls, getServiceBaseUrl, normalizeBaseUrl } from './env.accessor';
import type { EssiEnv } from './env.model';

const MOCK_ENV: EssiEnv = {
  appName: 'ESSI Test',
  envMode: 'test',
  tokenAuthExpirationMin: 60,
  tokenRenewBufferMin: 5,
  oauth: {
    clientUser: 'test_client',
    clientSecret: 'test_secret',
  },
  micros: {
    maestras: 'https://api.example.test/maestras/',
    admision: '/essi-admisioncitas-api/',
    consultaExterna: '/essi-consultaexterna-api',
    hospitalizacion: '/essi-hospitalizacion-api',
    farmacia: '/essi-farmacia-api',
    ayudaDx: '/essi-ayudadx-api',
    emergencia: '/essi-emergencia-api',
    integracion: '/essi-integracion-api',
    storage: 'https://storage.example.test',
  },
};

describe('env.accessor', () => {
  it('normaliza barras finales en las URLs', () => {
    expect(normalizeBaseUrl('https://api.example.test/maestras///')).toBe(
      'https://api.example.test/maestras',
    );
  });

  it('lanza error si recibe una URL vacia', () => {
    expect(() => normalizeBaseUrl('   ')).toThrowError();
  });

  it('retorna la URL base del microservicio solicitado sin slash final', () => {
    expect(getServiceBaseUrl('admision', MOCK_ENV)).toBe('/essi-admisioncitas-api');
    expect(getServiceBaseUrl('maestras', MOCK_ENV)).toBe('https://api.example.test/maestras');
  });

  it('lista todas las URLs normalizadas de microservicios', () => {
    const urls = getAllServiceBaseUrls(MOCK_ENV);
    expect(urls).toHaveLength(9);
    expect(urls.every((url) => !url.endsWith('/'))).toBe(true);
  });
});
