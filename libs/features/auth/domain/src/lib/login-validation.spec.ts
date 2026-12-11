import type { EssiCenter } from '@essi/auth';
import { describe, expect, it } from 'vitest';
import { filterCenters, LOGIN_LIMITS, validateLoginCredentials } from './login-validation';

const CENTERS: readonly EssiCenter[] = [
  { codCentro: 1, nomCentro: 'Hospital Guillermo Almenara', nomRed: 'Red Prestacional Almenara' },
  { codCentro: 2, nomCentro: 'Hospital Edgardo Rebagliati', nomRed: null },
];

describe('login-validation', () => {
  it('rechaza usuario vacio, espacios o mayor a 60 caracteres', () => {
    expect(validateLoginCredentials({ username: '', password: '123' }).valid).toBe(false);
    expect(validateLoginCredentials({ username: '   ', password: '123' }).valid).toBe(false);
    expect(
      validateLoginCredentials({
        username: 'a'.repeat(LOGIN_LIMITS.usernameMax + 1),
        password: '123',
      }).valid,
    ).toBe(false);
  });

  it('rechaza password vacio o mayor a 128 caracteres', () => {
    expect(validateLoginCredentials({ username: 'med01', password: '  ' }).valid).toBe(false);
    expect(
      validateLoginCredentials({
        username: 'med01',
        password: 'p'.repeat(LOGIN_LIMITS.passwordMax + 1),
      }).valid,
    ).toBe(false);
  });

  it('acepta credenciales validas y recorta espacios laterales', () => {
    const res = validateLoginCredentials({ username: ' med01 ', password: ' secret ' });
    expect(res.valid).toBe(true);
    expect(res.normalized).toEqual({ username: 'med01', password: 'secret' });
  });

  it('filtra centros por nombre o red tolerando nomRed null', () => {
    expect(filterCenters(CENTERS, '')).toHaveLength(2);
    expect(filterCenters(CENTERS, 'rebagliati')).toHaveLength(1);
    expect(filterCenters(CENTERS, 'prestacional almenara')).toHaveLength(1);
    expect(filterCenters(CENTERS, 'inexistente')).toEqual([]);
  });
});
