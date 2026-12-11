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

  it('adjunta Authorization Bearer a rutas privadas configuradas', () => {
    store.setSession({
      token: 'secret-jwt',
      user: { id: '1', username: 'doc', fullName: 'Doc', role: 'MED', permissions: [] },
    });

    http.get('https://api.example.test/maestras/cie10').subscribe();
    const req = controller.expectOne('https://api.example.test/maestras/cie10');
    expect(req.request.headers.get('Authorization')).toBe('Bearer secret-jwt');
    req.flush({});
  });

  it('no adjunta Authorization a /auth/login ni a URLs externas', () => {
    store.setSession({
      token: 'secret-jwt',
      user: { id: '1', username: 'doc', fullName: 'Doc', role: 'MED', permissions: [] },
    });

    http.post('https://api.example.test/admision/auth/login', {}).subscribe();
    const loginReq = controller.expectOne('https://api.example.test/admision/auth/login');
    expect(loginReq.request.headers.has('Authorization')).toBe(false);
    loginReq.flush({});

    http.get('https://external.cdn.test/file.json').subscribe();
    const extReq = controller.expectOne('https://external.cdn.test/file.json');
    expect(extReq.request.headers.has('Authorization')).toBe(false);
    extReq.flush({});
  });
});
