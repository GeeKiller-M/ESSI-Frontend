import { TestBed } from '@angular/core/testing';
import { type ActivatedRouteSnapshot, provideRouter, Router, type RouterStateSnapshot, UrlTree } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { guestOnlyGuard, menuPermissionGuard, sessionGuard } from './auth.guards';
import { AuthStore, type EssiCenter, type EssiUserSession } from './auth.store';
import { createMemoryStorage, ESSI_STORAGE } from './storage.port';

const CENTER: EssiCenter = { codCentro: 10, nomCentro: 'Hospital Base' };
const SESSION: EssiUserSession = {
  codUsuario: 'USR1',
  nombreUsuario: 'User',
  apePatUsuario: 'Test',
  apeMatUsuario: 'One',
  fullName: 'User Test One',
  emailUsuario: 'u@essalud.gob.pe',
  codPerfil: 'PRF1',
  nomPerfil: 'Admin',
  codCentro: 0,
  selectedCenterName: null,
  avatarUsuario: '',
  maqIP: '',
  tiempoSession: 30,
  centers: [CENTER],
  permissions: ['ADM_VIEW'],
  isAuthenticated: false,
};

describe('auth.guards', () => {
  let store: AuthStore;
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: ESSI_STORAGE, useValue: createMemoryStorage() },
      ],
    });
    store = TestBed.inject(AuthStore);
    router = TestBed.inject(Router);
  });

  it('sessionGuard redirige a /auth/login sin sesion o sin centro seleccionado', () => {
    const result = TestBed.runInInjectionContext(() =>
      sessionGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );
    expect(result instanceof UrlTree).toBe(true);
    expect(router.serializeUrl(result as UrlTree)).toBe('/auth/login');
  });

  it('guestOnlyGuard redirige a /home cuando sesion y centro estan activos', () => {
    store.setBearerToken('token-123');
    store.setPendingSession(SESSION);
    store.selectCenter(CENTER);

    const result = TestBed.runInInjectionContext(() =>
      guestOnlyGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );
    expect(result instanceof UrlTree).toBe(true);
    expect(router.serializeUrl(result as UrlTree)).toBe('/home');
  });

  it('menuPermissionGuard valida permisos declarados en route.data', () => {
    store.setBearerToken('token-123');
    store.setPendingSession(SESSION);
    store.selectCenter(CENTER);

    const allowed = TestBed.runInInjectionContext(() =>
      menuPermissionGuard(
        { data: { permission: 'ADM_VIEW' } } as unknown as ActivatedRouteSnapshot,
        {} as RouterStateSnapshot,
      ),
    );
    expect(allowed).toBe(true);

    const denied = TestBed.runInInjectionContext(() =>
      menuPermissionGuard(
        { data: { permission: 'ADMIN_ONLY' } } as unknown as ActivatedRouteSnapshot,
        {} as RouterStateSnapshot,
      ),
    );
    expect(denied instanceof UrlTree).toBe(true);
    expect(router.serializeUrl(denied as UrlTree)).toBe('/forbidden');
  });
});
