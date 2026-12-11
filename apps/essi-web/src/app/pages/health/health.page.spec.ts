import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ESSI_ENV } from '@essi/env';
import { API_ROUTES, ESSI_NOTIFIER, type EssiNotifier } from '@essi/http';
import { HealthPage } from './health.page';

describe('HealthPage', () => {
  const notifier: EssiNotifier = {
    success: vi.fn(),
    error: vi.fn(),
    warning: vi.fn(),
    info: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      imports: [HealthPage],
      providers: [{ provide: ESSI_NOTIFIER, useValue: notifier }],
    });
  });

  it('renderiza informacion de entorno y rutas globales', () => {
    const fixture = TestBed.createComponent(HealthPage);
    fixture.detectChanges();
    const text = (fixture.nativeElement as HTMLElement).textContent;
    expect(text).toContain(ESSI_ENV.appName);
    expect(text).toContain(API_ROUTES.auth.login);
    expect(text).toContain('Sin modulos clinicos migrados todavia');
  });

  it('dispara notificacion global al presionar el boton', () => {
    const fixture = TestBed.createComponent(HealthPage);
    fixture.detectChanges();
    const btn = (fixture.nativeElement as HTMLElement).querySelector('button');
    expect(btn).not.toBeNull();
    btn?.click();
    expect(notifier.success).toHaveBeenCalledTimes(1);
  });
});
