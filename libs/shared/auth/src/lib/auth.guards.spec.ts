import { TestBed } from '@angular/core/testing';
import { type ActivatedRouteSnapshot, provideRouter, Router, type RouterStateSnapshot, UrlTree } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { guestOnlyGuard, menuPermissionGuard, sessionGuard } from './auth.guards';
import { AuthStore } from './auth.store';
import { createMemoryStorage, ESSI_STORAGE } from './storage.port';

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

  it('sessionGuard redirige a /auth/login cuando no hay sesion', () => {
    const result = TestBed.runInInjectionContext(() =>
      sessionGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );
    expect(result instanceof UrlTree).toBe(true);
    expect(router.serializeUrl(result as UrlTree)).toBe('/auth/login');
  });

  it('guestOnlyGuard redirige a /home cuando ya existe sesion', () => {
    store.setSession({
      token: 'token-123',
      user: { id: '1', username: 'u', fullName: 'U', role: 'R', permissions: ['P1'] },
    });
    const result = TestBed.runInInjectionContext(() =>
      guestOnlyGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );
    expect(result instanceof UrlTree).toBe(true);
    expect(router.serializeUrl(result as UrlTree)).toBe('/home');
  });

  it('menuPermissionGuard valida permisos declarados en route.data', () => {
    store.setSession({
      token: 'token-123',
      user: { id: '1', username: 'u', fullName: 'U', role: 'R', permissions: ['ADM_VIEW'] },
    });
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
