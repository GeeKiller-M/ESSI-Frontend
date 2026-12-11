import { computed, inject, Service, signal } from '@angular/core';
import { ESSI_STORAGE, type EssiStorage } from './storage.port';

const TOKEN_STORAGE_KEY = 'essi.auth.token';
const SESSION_STORAGE_KEY = 'essi.auth.session';

export interface EssiCenter {
  readonly codCentro: number;
  readonly nomCentro: string;
  readonly nomCentroAbrev?: string;
  readonly codOri?: string;
  readonly codCen?: string;
  readonly codRed?: string | null;
  readonly nomRed?: string | null;
}

export interface EssiUserSession {
  readonly codUsuario: string;
  readonly nombreUsuario: string;
  readonly apePatUsuario: string;
  readonly apeMatUsuario: string;
  readonly fullName: string;
  readonly emailUsuario: string;
  readonly codPerfil: string;
  readonly nomPerfil: string;
  readonly codCentro: number;
  readonly selectedCenterName: string | null;
  readonly avatarUsuario: string;
  readonly maqIP: string;
  readonly tiempoSession: number;
  readonly centers: readonly EssiCenter[];
  readonly permissions: readonly string[];
  readonly isAuthenticated: boolean;
}

function readStoredSession(storage: EssiStorage | null): EssiUserSession | null {
  const raw = storage?.getItem(SESSION_STORAGE_KEY) ?? null;
  if (raw === null || raw.trim().length === 0) {
    return null;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return null;
    }
    return parsed as EssiUserSession;
  } catch {
    return null;
  }
}

@Service()
export class AuthStore {
  private readonly storage = inject(ESSI_STORAGE, { optional: true });

  private readonly tokenState = signal<string | null>(
    this.storage?.getItem(TOKEN_STORAGE_KEY) ?? null,
  );
  private readonly sessionState = signal<EssiUserSession | null>(
    readStoredSession(this.storage),
  );

  readonly token = this.tokenState.asReadonly();
  readonly session = this.sessionState.asReadonly();
  readonly centers = computed<readonly EssiCenter[]>(() => this.sessionState()?.centers ?? []);
  readonly selectedCenter = computed<EssiCenter | null>(() => {
    const current = this.sessionState();
    if (current === null) {
      return null;
    }
    return current.centers.find((center) => center.codCentro === current.codCentro) ?? null;
  });
  readonly canSwitchCenter = computed(() => this.centers().length > 1);
  readonly permissions = computed<readonly string[]>(
    () => this.sessionState()?.permissions ?? [],
  );
  readonly isAuthenticated = computed(() => {
    const currentToken = this.tokenState();
    const currentSession = this.sessionState();
    return (
      currentToken !== null &&
      currentToken.trim().length > 0 &&
      currentSession?.isAuthenticated === true
    );
  });

  setBearerToken(token: string): void {
    const cleanToken = token.trim();
    if (cleanToken.length === 0) {
      throw new Error('[AuthStore] El token de sesion no puede estar vacio.');
    }
    this.tokenState.set(cleanToken);
    this.storage?.setItem(TOKEN_STORAGE_KEY, cleanToken);
  }

  setPendingSession(session: EssiUserSession): void {
    const pendingSession: EssiUserSession = {
      ...session,
      isAuthenticated: false,
    };
    this.persistSession(pendingSession);
  }

  selectCenter(center: EssiCenter): void {
    const current = this.sessionState();
    if (current === null) {
      throw new Error('[AuthStore] No existe una sesion activa para asignar el centro.');
    }
    const authenticatedSession: EssiUserSession = {
      ...current,
      codCentro: center.codCentro,
      selectedCenterName: center.nomCentro,
      isAuthenticated: true,
    };
    this.persistSession(authenticatedSession);
  }

  hasPermission(permission: string): boolean {
    const clean = permission.trim();
    if (clean.length === 0) {
      return false;
    }
    return this.permissions().includes(clean);
  }

  clearSession(): void {
    this.tokenState.set(null);
    this.sessionState.set(null);
    this.storage?.removeItem(TOKEN_STORAGE_KEY);
    this.storage?.removeItem(SESSION_STORAGE_KEY);
  }

  private persistSession(session: EssiUserSession): void {
    this.sessionState.set(session);
    this.storage?.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  }
}
