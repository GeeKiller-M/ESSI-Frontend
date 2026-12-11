import { HttpClient, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthStore, createMemoryStorage, ESSI_STORAGE } from '@essi/auth';
import { API_ROUTES } from '@essi/http';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { executeOAuthUserLogin } from './security.queries';

const flushMicrotasks = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));

describe('security.queries', () => {
  let http: HttpClient;
  let controller: HttpTestingController;
  let authStore: AuthStore;

  beforeEach(() => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ESSI_STORAGE, useValue: createMemoryStorage() },
      ],
    });
    http = TestBed.inject(HttpClient);
    controller = TestBed.inject(HttpTestingController);
    authStore = TestBed.inject(AuthStore);
  });

  afterEach(() => {
    controller.verify();
  });

  it('ejecuta flujo OAuth de 2 pasos (token + getLogin) y guarda sesion pendiente', async () => {
    const promise = executeOAuthUserLogin(http, authStore, {
      username: ' MED01 ',
      password: ' secret123 ',
    });

    const oauthReq = controller.expectOne(API_ROUTES.auth.oauthToken);
    expect(oauthReq.request.method).toBe('POST');
    oauthReq.flush({ token: 'jwt-bearer-001' });

    await flushMicrotasks();
    const loginReq = controller.expectOne(API_ROUTES.auth.login);
    expect(loginReq.request.body).toEqual({ username: 'MED01', password: 'secret123' });
    loginReq.flush({
      codRpta: '1',
      desRpta: 'OK',
      data: {
        codUsuario: 'MED01',
        nombreUsuario: 'Ana',
        apePatUsuario: 'Perez',
        apeMatUsuario: 'Lopez',
        emailUsuario: 'ana@essalud.gob.pe',
        codPerfil: 'PRF1',
        nomPerfil: 'Medico',
        codCentro: 0,
        avatarUsuario: '',
        maqIP: '10.0.0.1',
        tiempoSession: 30,
        lstUsrCentro: [{ codCentro: 10, nomCentro: 'Hospital Almenara' }],
      },
    });

    const user = await promise;
    expect(user.codUsuario).toBe('MED01');
    expect(authStore.token()).toBe('jwt-bearer-001');
    expect(authStore.isAuthenticated()).toBe(false);
    expect(authStore.centers()).toHaveLength(1);
  });

  it('lanza error de negocio si codRpta es 0 o token OAuth viene vacio', async () => {
    const promise = executeOAuthUserLogin(http, authStore, {
      username: 'MED01',
      password: 'bad',
    });

    controller.expectOne(API_ROUTES.auth.oauthToken).flush({ token: 'jwt-ok' });
    await flushMicrotasks();
    controller.expectOne(API_ROUTES.auth.login).flush({
      codRpta: '0',
      desRpta: 'Credenciales incorrectas',
      data: null,
    });

    await expect(promise).rejects.toThrowError('Credenciales incorrectas');
  });
});
