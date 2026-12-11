import { Component, inject, signal } from '@angular/core';
import { ESSI_ENV } from '@essi/env';
import { API_ROUTES, ESSI_NOTIFIER } from '@essi/http';
import {
  EssiEmptyState,
  EssiPageShell,
  EssiSectionCard,
  HlmBadgeImports,
  HlmButtonImports,
} from '@essi/shared-ui';

@Component({
  selector: 'app-health-page',
  imports: [
    EssiEmptyState,
    EssiPageShell,
    EssiSectionCard,
    HlmBadgeImports,
    HlmButtonImports,
  ],
  template: `
    <essi-page-shell
      [title]="appName"
      subtitle="Arquitectura base Nx + Bun + Angular 22 + Spartan UI + TanStack Query"
      [badge]="envMode"
    >
      <button hlmBtn essiPageActions type="button" (click)="triggerToast()">
        Probar notificacion global
      </button>

      <div class="grid gap-4 md:grid-cols-2">
        <essi-section-card
          title="Rutas globales HTTP"
          subtitle="Registro centralizado desde .env"
          badge="9 microservicios"
        >
          <ul class="flex flex-col gap-2 text-xs text-muted-foreground">
            <li>Login: <code class="text-foreground">{{ loginRoute }}</code></li>
            <li>Maestras: <code class="text-foreground">{{ maestrasRoute }}</code></li>
            <li>Admision: <code class="text-foreground">{{ admisionRoute }}</code></li>
          </ul>
        </essi-section-card>

        <essi-section-card
          title="Estado del stack"
          subtitle="Verificacion sin modulos migrados"
          [badge]="checksCount() + ' pruebas'"
        >
          <div class="flex flex-wrap gap-2">
            <span hlmBadge>Zoneless</span>
            <span hlmBadge variant="secondary">TanStack Query</span>
            <span hlmBadge variant="outline">ESLint estricto</span>
          </div>
        </essi-section-card>
      </div>

      <essi-empty-state
        title="Sin modulos clinicos migrados todavia"
        description="La base compartida web y movil esta lista para iniciar la migracion incremental modulo por modulo siguiendo TDD."
        actionLabel="Registrar verificacion"
        (action)="incrementCheck()"
      />
    </essi-page-shell>
  `,
})
export class HealthPage {
  private readonly notifier = inject(ESSI_NOTIFIER);

  protected readonly appName = ESSI_ENV.appName;
  protected readonly envMode = ESSI_ENV.envMode;
  protected readonly loginRoute = API_ROUTES.auth.login;
  protected readonly maestrasRoute = API_ROUTES.maestras.base;
  protected readonly admisionRoute = API_ROUTES.admision.base;
  protected readonly checksCount = signal(0);

  protected triggerToast(): void {
    this.notifier.success('Arquitectura base operativa', 'Paleta Essalud y Spartan Sonner activos.');
  }

  protected incrementCheck(): void {
    this.checksCount.update((value) => value + 1);
  }
}
