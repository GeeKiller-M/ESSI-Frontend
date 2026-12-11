import type { EssiCenter } from '@essi/auth';
import type { LoginCredentials } from '@essi/data-access/security';

export const LOGIN_LIMITS = {
  usernameMin: 1,
  usernameMax: 60,
  passwordMin: 1,
  passwordMax: 128,
} as const;

export interface LoginValidationResult {
  readonly valid: boolean;
  readonly errorMessage: string | null;
  readonly normalized: LoginCredentials;
}

export function validateLoginCredentials(raw: LoginCredentials): LoginValidationResult {
  const username = raw.username.trim();
  const password = raw.password.trim();

  if (username.length < LOGIN_LIMITS.usernameMin || password.length < LOGIN_LIMITS.passwordMin) {
    return {
      valid: false,
      errorMessage: 'Por favor ingrese su usuario y contrasena para continuar.',
      normalized: { username, password },
    };
  }
  if (username.length > LOGIN_LIMITS.usernameMax) {
    return {
      valid: false,
      errorMessage: `El usuario no debe superar los ${String(LOGIN_LIMITS.usernameMax)} caracteres.`,
      normalized: { username, password },
    };
  }
  if (password.length > LOGIN_LIMITS.passwordMax) {
    return {
      valid: false,
      errorMessage: `La contrasena no debe superar los ${String(LOGIN_LIMITS.passwordMax)} caracteres.`,
      normalized: { username, password },
    };
  }

  return {
    valid: true,
    errorMessage: null,
    normalized: { username, password },
  };
}

export function filterCenters(
  centers: readonly EssiCenter[],
  searchTerm: string,
): readonly EssiCenter[] {
  const clean = searchTerm.trim().toLowerCase();
  if (clean.length === 0) {
    return centers;
  }
  return centers.filter((center) => {
    const nameMatch = center.nomCentro.toLowerCase().includes(clean);
    const networkName = (center.nomRed ?? '').toLowerCase();
    return nameMatch || networkName.includes(clean);
  });
}
