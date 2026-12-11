import { computed, inject, Service, signal } from '@angular/core';
import { ESSI_STORAGE } from './storage.port';

const TOKEN_STORAGE_KEY = 'essi.auth.token';

export interface AuthUser {
  readonly id: string;
  readonly username: string;
  readonly fullName: string;
  readonly role: string;
  readonly permissions: readonly string[];
}

export interface AuthSessionPayload {
  readonly token: string;
  readonly user: AuthUser;
}

@Service()
export class AuthStore {
  private readonly storage = inject(ESSI_STORAGE, { optional: true });

  private readonly tokenState = signal<string | null>(
    this.storage?.getItem(TOKEN_STORAGE_KEY) ?? null,
  );
  private readonly userState = signal<AuthUser | null>(null);

  readonly token = this.tokenState.asReadonly();
  readonly user = this.userState.asReadonly();
  readonly isAuthenticated = computed(() => {
    const current = this.tokenState();
    return current !== null && current.trim().length > 0;
  });
  readonly permissions = computed<readonly string[]>(() => this.userState()?.permissions ?? []);

  setSession(payload: AuthSessionPayload): void {
    const cleanToken = payload.token.trim();
    if (cleanToken.length === 0) {
      throw new Error('[AuthStore] El token de sesion no puede estar vacio.');
    }
    this.tokenState.set(cleanToken);
    this.userState.set(payload.user);
    this.storage?.setItem(TOKEN_STORAGE_KEY, cleanToken);
  }

  setUser(user: AuthUser): void {
    this.userState.set(user);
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
    this.userState.set(null);
    this.storage?.removeItem(TOKEN_STORAGE_KEY);
  }
}
