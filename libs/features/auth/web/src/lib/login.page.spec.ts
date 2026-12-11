import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { EssiCenter } from '@essi/auth';
import { AuthFacade } from '@essi/feature-auth-domain';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LoginPage } from './login.page';

interface MockAuthFacade {
  readonly step: ReturnType<typeof signal<'credentials' | 'center'>>;
  readonly centerSearch: ReturnType<typeof signal<string>>;
  readonly isSubmitting: ReturnType<typeof signal<boolean>>;
  readonly totalCenters: ReturnType<typeof signal<number>>;
  readonly filteredCenters: ReturnType<typeof signal<readonly EssiCenter[]>>;
  readonly submitCredentials: ReturnType<typeof vi.fn>;
  readonly updateCenterSearch: ReturnType<typeof vi.fn>;
  readonly chooseCenter: ReturnType<typeof vi.fn>;
  readonly goBackToCredentials: ReturnType<typeof vi.fn>;
}

describe('LoginPage', () => {
  let mockFacade: MockAuthFacade;

  beforeEach(async () => {
    TestBed.resetTestingModule();
    mockFacade = {
      step: signal<'credentials' | 'center'>('credentials'),
      centerSearch: signal(''),
      isSubmitting: signal(false),
      totalCenters: signal(2),
      filteredCenters: signal<readonly EssiCenter[]>([
        { codCentro: 10, nomCentro: 'Hospital Nacional Guillermo Almenara', codRed: '01' },
        { codCentro: 20, nomCentro: 'Hospital Nacional Edgardo Rebagliati', codRed: '02' },
      ]),
      submitCredentials: vi.fn().mockResolvedValue(undefined),
      updateCenterSearch: vi.fn((term: string) => mockFacade.centerSearch.set(term)),
      chooseCenter: vi.fn().mockResolvedValue(undefined),
      goBackToCredentials: vi.fn(() => mockFacade.step.set('credentials')),
    };

    await TestBed.configureTestingModule({
      imports: [LoginPage],
    })
      .overrideComponent(LoginPage, {
        set: { providers: [{ provide: AuthFacade, useValue: mockFacade }] },
      })
      .compileComponents();
  });

  it('renderiza el formulario de credenciales en el paso inicial y valida campos vacios', () => {
    const fixture = TestBed.createComponent(LoginPage);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const form = host.querySelector('form');
    expect(form).not.toBeNull();
    expect(host.textContent).toContain('Ingreso al Sistema');

    form?.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    expect(mockFacade.submitCredentials).not.toHaveBeenCalled();
    expect(host.textContent).toContain('Ingresa tu usuario institucional');
  });

  it('envia usuario y contrasena validos mediante AuthFacade', () => {
    const fixture = TestBed.createComponent(LoginPage);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const userInput = host.querySelector('#login-username') as HTMLInputElement;
    const passInput = host.querySelector('#login-password') as HTMLInputElement;

    userInput.value = 'MED001';
    userInput.dispatchEvent(new Event('input'));
    passInput.value = 'secret123';
    passInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const form = host.querySelector('form');
    form?.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    expect(mockFacade.submitCredentials).toHaveBeenCalledWith({
      username: 'MED001',
      password: 'secret123',
    });
  });

  it('permite alternar visibilidad de la contrasena', () => {
    const fixture = TestBed.createComponent(LoginPage);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const passInput = host.querySelector('#login-password') as HTMLInputElement;
    const toggleBtn = host.querySelector('[data-testid="toggle-password"]') as HTMLButtonElement;

    expect(passInput.type).toBe('password');
    toggleBtn.click();
    fixture.detectChanges();
    expect(passInput.type).toBe('text');
  });

  it('cambia al selector de centro asistencial y permite filtrar y elegir centro', () => {
    mockFacade.step.set('center');
    const fixture = TestBed.createComponent(LoginPage);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    expect(host.textContent).toContain('Selecciona tu centro asistencial');
    expect(host.textContent).toContain('Hospital Nacional Guillermo Almenara');

    const centerButton = host.querySelector(
      '[data-testid="center-option-10"]',
    ) as HTMLButtonElement;
    centerButton.click();

    expect(mockFacade.chooseCenter).toHaveBeenCalledWith({
      codCentro: 10,
      nomCentro: 'Hospital Nacional Guillermo Almenara',
      codRed: '01',
    });
  });
});
