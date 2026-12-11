import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { AuthStore, type EssiCenter, type EssiUserSession } from './auth.store';
import { createMemoryStorage, ESSI_STORAGE, type EssiStorage } from './storage.port';

const CENTER_A: EssiCenter = { codCentro: 101, nomCentro: 'Hospital Almenara' };
const CENTER_B: EssiCenter = { codCentro: 102, nomCentro: 'Hospital Rebagliati' };

const BASE_SESSION: EssiUserSession = {
  codUsuario: 'MED001',
  nombreUsuario: 'Ana',
  apePatUsuario: 'Perez',
  apeMatUsuario: 'Lopez',
  fullName: 'Ana Perez Lopez',
  emailUsuario: 'ana@essalud.gob.pe',
  codPerfil: 'PRF_MED',
  nomPerfil: 'Medico',
  codCentro: 0,
  selectedCenterName: null,
  avatarUsuario: '',
  maqIP: '10.0.0.1',
  tiempoSession: 30,
  centers: [CENTER_A, CENTER_B],
  permissions: ['ADMISION_READ'],
  isAuthenticated: false,
};

describe('AuthStore', () => {
  let store: AuthStore;
  let storage: EssiStorage;

  beforeEach(() => {
    storage = createMemoryStorage();
    TestBed.configureTestingModule({
      providers: [{ provide: ESSI_STORAGE, useValue: storage }],
    });
    store = TestBed.inject(AuthStore);
  });

  it('inicia sin sesion autenticada y tolera JSON corrupto en storage', () => {
    const brokenStorage = createMemoryStorage();
    brokenStorage.setItem('essi.auth.session', '{not-valid-json');
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [{ provide: ESSI_STORAGE, useValue: brokenStorage }],
    });
    const freshStore = TestBed.inject(AuthStore);
    expect(freshStore.isAuthenticated()).toBe(false);
    expect(freshStore.session()).toBeNull();
  });

  it('completa autenticacion en 2 pasos: Bearer + seleccion de centro', () => {
    store.setBearerToken('jwt-demo-token');
    store.setPendingSession(BASE_SESSION);
    expect(store.isAuthenticated()).toBe(false);
    expect(store.canSwitchCenter()).toBe(true);

    store.selectCenter(CENTER_B);
    expect(store.isAuthenticated()).toBe(true);
    expect(store.selectedCenter()?.codCentro).toBe(102);
    expect(store.session()?.selectedCenterName).toBe('Hospital Rebagliati');
    expect(store.hasPermission('ADMISION_READ')).toBe(true);
    expect(store.hasPermission('   ')).toBe(false);
  });

  it('rechaza tokens vacios o seleccionar centro sin sesion', () => {
    expect(() => store.setBearerToken('   ')).toThrowError();
    expect(() => store.selectCenter(CENTER_A)).toThrowError();
  });

  it('limpia token y sesion del storage al cerrar sesion', () => {
    store.setBearerToken('jwt-demo-token');
    store.setPendingSession(BASE_SESSION);
    store.selectCenter(CENTER_A);

    store.clearSession();
    expect(store.isAuthenticated()).toBe(false);
    expect(store.token()).toBeNull();
    expect(store.session()).toBeNull();
  });
});
