import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { authInterceptor } from './auth.interceptor';
import { AuthStore } from './auth.store';
import { createMemoryStorage, ESSI_STORAGE } from './storage.port';

vi.mock('@essi/env', () => ({
  ESSI_ENV: {
    appName: 'ESSI Test',
    envMode: 'test',
    tokenAuthExpirationMin: 60,
    tokenRenewBufferMin: 5,
    oauth: { clientUser: 'client', clientSecret: 'secret' },
    micros: {
      maestras: 'https://api.example.test/maestras',
      admision: 'https://api.example.test/admision',
      consultaExterna: '/essi-consultaexterna-api',
      hospitalizacion: '/essi-hospitalizacion-api',
      farmacia: '/essi-farmacia-api',
      ayudaDx: '/essi-ayudadx-api',
      emergencia: '/essi-emergencia-api',
      integracion: '/essi-integracion-api',
      storage: 'https://storage.example.test',
    },
  },
  getServiceBaseUrl: (k: string) =>
    k === 'admision' ? 'https://api.example.test/admision' : `/essi-${k}-api`,
  getAllServiceBaseUrls: () => [
    'https://api.example.test/maestras',
    'https://api.example.test/admision',
  ],
}));

describe('authInterceptor', () => {
  let http: HttpClient;
  let controller: HttpTestingController;
  let store: AuthStore;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: ESSI_STORAGE, useValue: createMemoryStorage() },
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    controller = TestBed.inject(HttpTestingController);
    store = TestBed.inject(AuthStore);
  });

  afterEach(() => {
    controller.verify();
  });

  it('adjunta Bearer en getLogin, getMenuOpciones y APIs protegidas', () => {
    store.setBearerToken('secret-jwt');

    http.post('https://api.example.test/admision/v1/seguridad/getLogin', {}).subscribe();
    const loginReq = controller.expectOne('https://api.example.test/admision/v1/seguridad/getLogin');
    expect(loginReq.request.headers.get('Authorization')).toBe('Bearer secret-jwt');
    loginReq.flush({});

    http.get('https://api.example.test/maestras/cie10').subscribe();
    const maestrasReq = controller.expectOne('https://api.example.test/maestras/cie10');
    expect(maestrasReq.request.headers.get('Authorization')).toBe('Bearer secret-jwt');
    maestrasReq.flush({});
  });

  it('no adjunta Authorization a /v1/auth/login ni a URLs externas', () => {
    store.setBearerToken('secret-jwt');

    http.post('https://api.example.test/admision/v1/auth/login', {}).subscribe();
    const oauthReq = controller.expectOne('https://api.example.test/admision/v1/auth/login');
    expect(oauthReq.request.headers.has('Authorization')).toBe(false);
    oauthReq.flush({});

    http.get('https://external.cdn.test/file.json').subscribe();
    const extReq = controller.expectOne('https://external.cdn.test/file.json');
    expect(extReq.request.headers.has('Authorization')).toBe(false);
    extReq.flush({});
  });
});
