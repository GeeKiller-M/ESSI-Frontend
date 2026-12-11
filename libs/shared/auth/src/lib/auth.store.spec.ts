import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { AuthStore } from './auth.store';
import { createMemoryStorage, ESSI_STORAGE } from './storage.port';

describe('AuthStore', () => {
  let store: AuthStore;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: ESSI_STORAGE, useValue: createMemoryStorage() }],
    });
    store = TestBed.inject(AuthStore);
  });

  it('inicia sin sesion autenticada', () => {
    expect(store.isAuthenticated()).toBe(false);
    expect(store.token()).toBeNull();
    expect(store.permissions()).toEqual([]);
  });

  it('guarda sesion valida y verifica permisos', () => {
    store.setSession({
      token: 'jwt-demo-token',
      user: {
        id: '1',
        username: 'medico.essi',
        fullName: 'Dr. Prueba',
        role: 'MEDICO',
        permissions: ['ADMISION_READ'],
      },
    });
    expect(store.isAuthenticated()).toBe(true);
    expect(store.hasPermission('ADMISION_READ')).toBe(true);
    expect(store.hasPermission('FARMACIA_WRITE')).toBe(false);
    expect(store.hasPermission('   ')).toBe(false);
  });

  it('rechaza tokens vacios', () => {
    expect(() =>
      store.setSession({
        token: '   ',
        user: { id: '1', username: 'a', fullName: 'b', role: 'c', permissions: [] },
      }),
    ).toThrowError();
  });

  it('limpia la sesion completamente', () => {
    store.setSession({
      token: 'jwt-demo-token',
      user: { id: '1', username: 'a', fullName: 'b', role: 'c', permissions: ['X'] },
    });
    store.clearSession();
    expect(store.isAuthenticated()).toBe(false);
    expect(store.user()).toBeNull();
  });
});
