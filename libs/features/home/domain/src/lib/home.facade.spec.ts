import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthStore, createMemoryStorage, ESSI_STORAGE, type EssiUserSession } from '@essi/auth';
import { API_ROUTES, ESSI_NOTIFIER, provideEssiQuery } from '@essi/http';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HomeFacade } from './home.facade';

function buildPendingSession(): EssiUserSession {
  return {
    codUsuario: 'MED01',
    nombreUsuario: 'Ana',
    apePatUsuario: 'Perez',
    apeMatUsuario: 'Quispe',
    fullName: 'Ana Perez Quispe',
    emailUsuario: 'ana@essalud.gob.pe',
    codPerfil: 'PRF01',
    nomPerfil: 'Medico',
    codCentro: 0,
    selectedCenterName: null,
    avatarUsuario: '',
    maqIP: '127.0.0.1',
    tiempoSession: 30,
    centers: [
      { codCentro: 10, nomCentro: 'Hospital Almenara', codRed: '01' },
      { codCentro: 20, nomCentro: 'Hospital Rebagliati', codRed: '02' },
    ],
    permissions: [],
    isAuthenticated: false,
  };
}

const MENU_PAYLOAD = {
  codRpta: '0',
  data: [
    {
      codOpcion: '1',
      desOpcion: 'Consulta Externa',
      desRuta: '/outpatient-consultation',
      icoOpcion: 'https://cdn.essalud.gob.pe/consulta.webp',
      nroOrden: 1,
      opcionesHijas: [
        {
          codOpcion: '1-1',
          desOpcion: 'Atencion Ambulatoria',
          desRuta: '/outpatient-consultation/care',
          nroOrden: 1,
          opcionesHijas: [],
        },
      ],
    },
    {
      codOpcion: '2',
      desOpcion: 'Farmacia',
      desRuta: '/pharmacy',
      icoOpcion: 'icon-pharmacy',
      nroOrden: 2,
      opcionesHijas: [],
    },
  ],
};

describe('HomeFacade', () => {
  let facade: HomeFacade;
  let controller: HttpTestingController;
  let router: Router;
  let authStore: AuthStore;
  const notifier = {
    success: vi.fn(),
    error: vi.fn(),
    warning: vi.fn(),
    info: vi.fn(),
  };

  beforeEach(() => {
    TestBed.resetTestingModule();
    vi.clearAllMocks();

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        provideEssiQuery(),
        { provide: ESSI_STORAGE, useValue: createMemoryStorage() },
        { provide: ESSI_NOTIFIER, useValue: notifier },
        HomeFacade,
      ],
    });

    authStore = TestBed.inject(AuthStore);
    authStore.setBearerToken('jwt-active');
    authStore.setPendingSession(buildPendingSession());
    authStore.selectCenter({ codCentro: 10, nomCentro: 'Hospital Almenara', codRed: '01' });

    facade = TestBed.inject(HomeFacade);
    controller = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  async function flushMenuResponse(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 0));
    controller
      .expectOne(API_ROUTES.security.menuOptions('PRF01', 'MED01'))
      .flush(MENU_PAYLOAD);
    await new Promise((resolve) => setTimeout(resolve, 0));
  }

  it('carga modulos generales desde security menu y selecciona el primero por defecto', async () => {
    await flushMenuResponse();

    expect(facade.filteredModules()).toHaveLength(2);
    expect(facade.inspectedModule()?.codOpcion).toBe('1');
    expect(facade.totalSubOptions()).toBe(1);
  });

  it('filtra modulos por texto y cambia viewMode y mobileTab', async () => {
    await flushMenuResponse();

    facade.updateSearchQuery('farmacia');
    expect(facade.filteredModules()).toHaveLength(1);
    expect(facade.filteredModules()[0]?.desOpcion).toBe('Farmacia');

    facade.setViewMode('list');
    expect(facade.viewMode()).toBe('list');

    facade.setMobileTab('profile');
    expect(facade.mobileTab()).toBe('profile');
  });

  it('permite inspeccionar un modulo y cambiar de centro asistencial', async () => {
    await flushMenuResponse();
    const pharmacy = facade.filteredModules()[1];
    expect(pharmacy).toBeDefined();
    if (pharmacy !== undefined) {
      facade.inspectModule(pharmacy);
    }
    expect(facade.inspectedModule()?.codOpcion).toBe('2');

    facade.switchCenter({ codCentro: 20, nomCentro: 'Hospital Rebagliati', codRed: '02' });
    expect(authStore.selectedCenter()?.codCentro).toBe(20);
    expect(notifier.success).toHaveBeenCalled();
  });

  it('cierra sesion llamando a logout, limpia AuthStore y navega a /auth/login', async () => {
    const navSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    await flushMenuResponse();

    const logoutPromise = facade.logout();
    await new Promise((resolve) => setTimeout(resolve, 0));
    controller.expectOne(API_ROUTES.auth.logout).flush({ ok: true });
    await logoutPromise;

    expect(authStore.isAuthenticated()).toBe(false);
    expect(navSpy).toHaveBeenCalledWith('/auth/login');
  });
});
