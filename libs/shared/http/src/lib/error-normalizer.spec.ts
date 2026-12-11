import { HttpErrorResponse } from '@angular/common/http';
import { describe, expect, it } from 'vitest';
import { normalizeHttpError } from './error-normalizer';

describe('normalizeHttpError', () => {
  it('maneja payloads null y undefined de forma segura', () => {
    const nullErr = normalizeHttpError(new HttpErrorResponse({ status: 500, error: null }));
    expect(nullErr.status).toBe(500);
    expect(nullErr.code).toBe('HTTP_500');
    expect(nullErr.message).toBe('Ocurrio un error interno en el servidor.');
    expect(nullErr.details).toEqual([]);

    const undefinedErr = normalizeHttpError(undefined);
    expect(undefinedErr.status).toBe(-1);
    expect(undefinedErr.code).toBe('UNKNOWN_ERROR');
  });

  it('extrae mensaje y detalles de objetos backend anidados', () => {
    const res = normalizeHttpError(
      new HttpErrorResponse({
        status: 422,
        error: {
          code: 'VAL_01',
          error: { mensaje: 'Documento invalido' },
          errors: ['DNI debe tener 8 digitos', 123, ''],
        },
      }),
    );
    expect(res.code).toBe('VAL_01');
    expect(res.message).toBe('Documento invalido');
    expect(res.details).toEqual(['DNI debe tener 8 digitos']);
  });

  it('detecta errores de red con status 0', () => {
    const netErr = normalizeHttpError(new HttpErrorResponse({ status: 0, error: null }));
    expect(netErr.message).toContain('conectar con el servidor');
  });
});
