import { ESSI_ENV, type EssiEnv, type EssiMicroserviceKey, getServiceBaseUrl } from '@essi/env';

function normalizePath(path: string): string {
  const trimmed = path.trim();
  if (trimmed.length === 0) {
    return '';
  }
  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
}

export function buildApiUrl(
  service: EssiMicroserviceKey,
  path: string,
  env: EssiEnv = ESSI_ENV,
): string {
  const baseUrl = getServiceBaseUrl(service, env);
  return `${baseUrl}${normalizePath(path)}`;
}

export interface EssiApiRoutes {
  readonly auth: {
    readonly login: string;
    readonly refresh: string;
    readonly logout: string;
    readonly profile: string;
  };
  readonly maestras: {
    readonly base: string;
  };
  readonly admision: {
    readonly base: string;
  };
  readonly consultaExterna: {
    readonly base: string;
  };
  readonly hospitalizacion: {
    readonly base: string;
  };
  readonly farmacia: {
    readonly base: string;
  };
  readonly ayudaDx: {
    readonly base: string;
  };
  readonly emergencia: {
    readonly base: string;
  };
  readonly integracion: {
    readonly base: string;
  };
  readonly storage: {
    readonly base: string;
  };
}

export function createApiRoutes(env: EssiEnv = ESSI_ENV): EssiApiRoutes {
  return {
    auth: {
      login: buildApiUrl('admision', '/auth/login', env),
      refresh: buildApiUrl('admision', '/auth/refresh', env),
      logout: buildApiUrl('admision', '/auth/logout', env),
      profile: buildApiUrl('admision', '/auth/profile', env),
    },
    maestras: { base: getServiceBaseUrl('maestras', env) },
    admision: { base: getServiceBaseUrl('admision', env) },
    consultaExterna: { base: getServiceBaseUrl('consultaExterna', env) },
    hospitalizacion: { base: getServiceBaseUrl('hospitalizacion', env) },
    farmacia: { base: getServiceBaseUrl('farmacia', env) },
    ayudaDx: { base: getServiceBaseUrl('ayudaDx', env) },
    emergencia: { base: getServiceBaseUrl('emergencia', env) },
    integracion: { base: getServiceBaseUrl('integracion', env) },
    storage: { base: getServiceBaseUrl('storage', env) },
  };
}

export const API_ROUTES: EssiApiRoutes = createApiRoutes();
