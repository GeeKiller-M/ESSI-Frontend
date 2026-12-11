import { type HttpClient } from '@angular/common/http';
import { type AuthStore, type EssiUserSession } from '@essi/auth';
import { ESSI_ENV } from '@essi/env';
import {
  API_ROUTES,
  createEssiMutationOptions,
  createEssiQueryOptions,
  QUERY_STALE_TIMES,
} from '@essi/http';
import { lastValueFrom } from 'rxjs';
import { mapMenuTree, parseMenuResponse } from './menu-mapper';
import type {
  ApiLoginResponse,
  ApiLoginUser,
  LoginCredentials,
  MenuTreeResult,
  OAuthTokenResponse,
} from './security.models';

function mapApiUserToSession(user: ApiLoginUser): EssiUserSession {
  const apePat = (user.apePatUsuario ?? '').trim();
  const apeMat = (user.apeMatUsuario ?? '').trim();
  const nombre = user.nombreUsuario.trim();
  const fullName = [nombre, apePat, apeMat].filter((part) => part.length > 0).join(' ');

  return {
    codUsuario: user.codUsuario.trim(),
    nombreUsuario: nombre,
    apePatUsuario: apePat,
    apeMatUsuario: apeMat,
    fullName,
    emailUsuario: (user.emailUsuario ?? '').trim(),
    codPerfil: user.codPerfil.trim(),
    nomPerfil: (user.nomPerfil ?? '').trim(),
    codCentro: user.codCentro ?? 0,
    selectedCenterName: null,
    avatarUsuario: (user.avatarUsuario ?? '').trim(),
    maqIP: (user.maqIP ?? '').trim(),
    tiempoSession: user.tiempoSession ?? ESSI_ENV.tokenAuthExpirationMin,
    centers: user.lstUsrCentro ?? [],
    permissions: [],
    isAuthenticated: false,
  };
}

async function ensureBearerToken(http: HttpClient, authStore: AuthStore): Promise<void> {
  const existing = authStore.token();
  if (existing !== null && existing.trim().length > 0) {
    return;
  }
  const oauthRes = await lastValueFrom(
    http.post<OAuthTokenResponse>(API_ROUTES.auth.oauthToken, {
      username: ESSI_ENV.oauth.clientUser,
      password: ESSI_ENV.oauth.clientSecret,
    }),
  );
  const token = (oauthRes.token ?? '').trim();
  if (token.length === 0) {
    throw new Error('No se recibio token OAuth del servidor.');
  }
  authStore.setBearerToken(token);
}

export async function executeOAuthUserLogin(
  http: HttpClient,
  authStore: AuthStore,
  credentials: LoginCredentials,
): Promise<EssiUserSession> {
  await ensureBearerToken(http, authStore);
  const res = await lastValueFrom(
    http.post<ApiLoginResponse>(API_ROUTES.auth.login, {
      username: credentials.username.trim(),
      password: credentials.password.trim(),
    }),
  );
  if (res.codRpta === '0' || res.data === null || res.data === undefined) {
    const message = (res.desRpta ?? '').trim();
    throw new Error(
      message.length > 0 ? message : 'No se pudo iniciar sesion con las credenciales.',
    );
  }
  const session = mapApiUserToSession(res.data);
  authStore.setPendingSession(session);
  return session;
}

export function createLoginMutationOptions(http: HttpClient, authStore: AuthStore) {
  return createEssiMutationOptions<EssiUserSession, LoginCredentials>({
    mutationFn: (credentials) => executeOAuthUserLogin(http, authStore, credentials),
  });
}

export function createLogoutMutationOptions(http: HttpClient) {
  return createEssiMutationOptions<void, void>({
    mutationFn: async () => {
      await lastValueFrom(http.post<unknown>(API_ROUTES.auth.logout, {}));
    },
    meta: { silentError: true },
  });
}

export function createMenuOptionsQueryOptions(
  http: HttpClient,
  codPerfil: string,
  codUsuario: string,
) {
  const cleanPerfil = codPerfil.trim();
  const cleanUsuario = codUsuario.trim();
  return createEssiQueryOptions<MenuTreeResult>({
    queryKey: ['security', 'menu-options', cleanPerfil, cleanUsuario] as const,
    enabled: cleanPerfil.length > 0 && cleanUsuario.length > 0,
    staleTime: QUERY_STALE_TIMES.catalogs,
    queryFn: async () => {
      const response = await lastValueFrom(
        http.get<unknown>(API_ROUTES.security.menuOptions(cleanPerfil, cleanUsuario)),
      );
      return mapMenuTree(parseMenuResponse(response));
    },
  });
}
