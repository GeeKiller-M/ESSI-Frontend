import { HttpClient } from '@angular/common/http';
import { computed, inject, Service, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthStore, type EssiCenter } from '@essi/auth';
import { createLoginMutationOptions, type LoginCredentials } from '@essi/data-access/security';
import { ESSI_NOTIFIER } from '@essi/http';
import { injectMutation } from '@tanstack/angular-query';
import { filterCenters, validateLoginCredentials } from './login-validation';

export type AuthStep = 'credentials' | 'center';

@Service()
export class AuthFacade {
  private readonly http = inject(HttpClient);
  private readonly authStore = inject(AuthStore);
  private readonly router = inject(Router);
  private readonly notifier = inject(ESSI_NOTIFIER, { optional: true });

  private readonly stepState = signal<AuthStep>('credentials');
  private readonly pendingCentersState = signal<readonly EssiCenter[]>([]);
  private readonly centerSearchState = signal<string>('');

  private readonly loginMutation = injectMutation(() =>
    createLoginMutationOptions(this.http, this.authStore),
  );

  readonly step = this.stepState.asReadonly();
  readonly centerSearch = this.centerSearchState.asReadonly();
  readonly isSubmitting = computed(() => this.loginMutation.isPending());
  readonly totalCenters = computed(() => this.pendingCentersState().length);
  readonly filteredCenters = computed(() =>
    filterCenters(this.pendingCentersState(), this.centerSearchState()),
  );

  async submitCredentials(raw: LoginCredentials): Promise<void> {
    const validation = validateLoginCredentials(raw);
    if (!validation.valid) {
      this.notifier?.warning(
        'Campos requeridos',
        validation.errorMessage ?? 'Complete sus credenciales.',
      );
      return;
    }

    try {
      const session = await this.loginMutation.mutateAsync(validation.normalized);
      if (session.centers.length === 0) {
        this.notifier?.error(
          'Sin centros asignados',
          'Tu usuario no tiene un centro asistencial habilitado.',
        );
        return;
      }
      this.pendingCentersState.set(session.centers);
      this.centerSearchState.set('');
      this.stepState.set('center');
      this.notifier?.success(`Bienvenido ${session.nombreUsuario}`);
    } catch {
      // El error HTTP o de negocio ya se notifica globalmente en MutationCache.
    }
  }

  updateCenterSearch(value: string): void {
    this.centerSearchState.set(value);
  }

  async chooseCenter(center: EssiCenter): Promise<void> {
    this.authStore.selectCenter(center);
    await this.router.navigateByUrl('/home');
  }

  goBackToCredentials(): void {
    this.centerSearchState.set('');
    this.stepState.set('credentials');
  }
}
