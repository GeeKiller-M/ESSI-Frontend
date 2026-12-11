import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthStore, createMemoryStorage, ESSI_STORAGE } from '@essi/auth';
import { API_ROUTES, ESSI_NOTIFIER, type EssiNotifier, provideEssiQuery } from '@essi/http';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthFacade } from './auth.facade';

describe('AuthFacade', () => {
  let facade: AuthFacade;
  let controller: HttpTestingController;
  let router: Router;
  const notifier: EssiNotifier = {
    success: vi.fn(),
    error: vi.fn(),
    warning: vi.fn(),
    info: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideEssiQuery(),
        { provide: ESSI_STORAGE, useValue: createMemoryStorage() },
        { provide: ESSI_NOTIFIER, useValue: notifier },
      ],
    });
    facade = TestBed.inject(AuthFacade);
    controller = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    controller.verify();
  });

  it('no dispara HTTP si las credenciales son invalidas y notifica advertencia', async () => {
    await facade.submitCredentials({ username: '   ', password: '' });
    expect(facade.step()).toBe('credentials');
    expect(notifier.warning).toHaveBeenCalledTimes(1);
  });

  it('avanza a selector de centro al autenticar usuario con centros asignados', async () => {
    const navSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    const promise = facade.submitCredentials({ username: 'MED01', password: 'secret' });
    await new Promise((resolve) => setTimeout(resolve, 0));

    controller.expectOne(API_ROUTES.auth.oauthToken).flush({ token: 'jwt-001' });
    await new Promise((resolve) => setTimeout(resolve, 0));
    controller.expectOne(API_ROUTES.auth.login).flush({
      codRpta: '1',
      desRpta: 'OK',
      data: {
        codUsuario: 'MED01',
        nombreUsuario: 'Ana',
        codPerfil: 'PRF1',
        lstUsrCentro: [{ codCentro: 10, nomCentro: 'Hospital Almenara' }],
      },
    });

    await promise;
    expect(facade.step()).toBe('center');
    expect(facade.filteredCenters()).toHaveLength(1);

    await facade.chooseCenter({ codCentro: 10, nomCentro: 'Hospital Almenara' });
    expect(TestBed.inject(AuthStore).isAuthenticated()).toBe(true);
    expect(navSpy).toHaveBeenCalledWith('/home');
  });

  it('muestra error si el usuario no tiene centros asignados', async () => {
    const promise = facade.submitCredentials({ username: 'MED01', password: 'secret' });
    await new Promise((resolve) => setTimeout(resolve, 0));
    controller.expectOne(API_ROUTES.auth.oauthToken).flush({ token: 'jwt-001' });
    await new Promise((resolve) => setTimeout(resolve, 0));
    controller.expectOne(API_ROUTES.auth.login).flush({
      codRpta: '1',
      desRpta: 'OK',
      data: {
        codUsuario: 'MED01',
        nombreUsuario: 'Ana',
        codPerfil: 'PRF1',
        lstUsrCentro: [],
      },
    });

    await promise;
    expect(facade.step()).toBe('credentials');
    expect(notifier.error).toHaveBeenCalledTimes(1);
  });
});
