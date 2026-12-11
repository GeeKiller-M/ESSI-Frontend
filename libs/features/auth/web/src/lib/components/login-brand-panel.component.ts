import { Component } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideActivity, lucideShieldCheck } from '@ng-icons/lucide';

@Component({
  selector: 'essi-login-brand-panel',
  imports: [NgIcon],
  providers: [provideIcons({ lucideActivity, lucideShieldCheck })],
  template: `
    <aside
      class="relative hidden h-full overflow-hidden border-r border-border bg-primary text-primary-foreground md:flex md:flex-col md:justify-between md:p-8 lg:p-10"
    >
      <img
        src="/assets/img/fondo-card-login.webp"
        alt=""
        aria-hidden="true"
        class="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25 mix-blend-luminosity"
      />
      <div
        aria-hidden="true"
        class="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary via-primary/90 to-secondary/75"
      ></div>

      <header class="relative z-10 flex items-center justify-between gap-4">
        <div class="flex items-center gap-3 rounded-xl bg-white/95 px-3.5 py-2 shadow-sm">
          <img
            src="/assets/img/essalud.webp"
            alt="EsSalud"
            class="h-7 w-auto object-contain"
          />
        </div>
        <span
          class="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-medium text-white"
        >
          <ng-icon name="lucideShieldCheck" class="text-sm" />
          Acceso Seguro OAuth 2.0
        </span>
      </header>

      <div class="relative z-10 my-auto max-w-lg space-y-4 py-6">
        <h2 class="font-heading text-3xl font-bold leading-tight tracking-tight text-white lg:text-4xl">
          Servicio de Salud Inteligente para la atencion clinica integral
        </h2>
        <p class="text-sm leading-relaxed text-white/85 lg:text-base">
          Plataforma unificada de EsSalud para gestion ambulatoria, hospitalizacion, farmacia,
          ayuda al diagnostico y trazabilidad asistencial por establecimiento.
        </p>

        <div class="grid grid-cols-2 gap-3 pt-2">
          <div class="rounded-xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur-sm">
            <div class="flex items-center gap-2 text-xs font-medium text-white/80">
              <ng-icon name="lucideActivity" class="text-sm" />
              Cobertura asistencial
            </div>
            <p class="mt-1 font-heading text-lg font-semibold text-white">Multi-Centro</p>
          </div>
          <div class="rounded-xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur-sm">
            <div class="flex items-center gap-2 text-xs font-medium text-white/80">
              <ng-icon name="lucideShieldCheck" class="text-sm" />
              Sesion auditable
            </div>
            <p class="mt-1 font-heading text-lg font-semibold text-white">Token JWT</p>
          </div>
        </div>
      </div>

      <footer class="relative z-10 flex items-end justify-between gap-4 border-t border-white/20 pt-5">
        <div class="flex items-center gap-3">
          <img
            src="/assets/img/almenara.webp"
            alt="Red Prestacional Almenara"
            class="h-11 w-11 rounded-lg border border-white/25 bg-white/95 object-contain p-1"
          />
          <div>
            <p class="text-sm font-semibold text-white">Seguro Social de Salud - EsSalud</p>
            <p class="text-xs text-white/75">Sistema ESSI v2</p>
          </div>
        </div>

        <img
          src="/assets/img/medico-essalud.webp"
          alt="Personal asistencial EsSalud"
          class="hidden h-24 w-auto rounded-lg object-contain opacity-95 xl:block"
        />
      </footer>
    </aside>
  `,
})
export class LoginBrandPanelComponent {}
