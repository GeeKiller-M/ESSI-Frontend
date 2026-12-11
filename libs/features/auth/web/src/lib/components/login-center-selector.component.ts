import { Component, input, output } from '@angular/core';
import type { EssiCenter } from '@essi/auth';
import {
  EssiEmptyState,
  HlmBadgeImports,
  HlmButtonImports,
  HlmInputImports,
} from '@essi/shared-ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideArrowLeft,
  lucideBuilding2,
  lucideChevronRight,
  lucideSearch,
} from '@ng-icons/lucide';

@Component({
  selector: 'essi-login-center-selector',
  imports: [EssiEmptyState, HlmBadgeImports, HlmButtonImports, HlmInputImports, NgIcon],
  providers: [provideIcons({ lucideArrowLeft, lucideBuilding2, lucideChevronRight, lucideSearch })],
  template: `
    <div class="flex h-full max-h-[34rem] flex-col gap-4">
      <div class="space-y-1.5">
        <div class="flex items-center justify-between gap-2">
          <h1 class="font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Selecciona tu centro asistencial
          </h1>
          <span hlmBadge variant="secondary" class="tabular-nums shrink-0">
            {{ totalCenters() }} disp.
          </span>
        </div>
        <p class="text-sm text-muted-foreground">
          Elige el establecimiento con el que operaras durante esta sesion.
        </p>
      </div>

      <div class="relative">
        <ng-icon
          name="lucideSearch"
          class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-base text-muted-foreground"
        />
        <input
          hlmInput
          type="search"
          aria-label="Buscar centro asistencial"
          placeholder="Buscar centro o red asistencial..."
          class="min-h-[44px] w-full pl-9"
          [value]="searchTerm()"
          (input)="onSearchInput($event)"
        />
      </div>

      <div class="min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
        @if (centers().length === 0) {
          <essi-empty-state
            title="Sin centros coincidentes"
            description="No encontramos establecimientos con ese criterio de busqueda."
          />
        } @else {
          @for (center of centers(); track center.codCentro) {
            <button
              type="button"
              [attr.data-testid]="'center-option-' + center.codCentro"
              class="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-lg border border-border bg-card px-3.5 py-2.5 text-left transition-colors hover:border-primary/60 hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
              (click)="centerSelected.emit(center)"
            >
              <div class="flex min-w-0 items-center gap-3">
                <span
                  class="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border bg-muted text-primary"
                >
                  <ng-icon name="lucideBuilding2" class="text-base" />
                </span>
                <div class="min-w-0">
                  <p class="truncate text-sm font-medium text-foreground">{{ center.nomCentro }}</p>
                  <p class="truncate text-xs text-muted-foreground">
                    <span class="tabular-nums">Cod. {{ center.codCentro }}</span>
                    @if ((center.nomRed ?? '').length > 0) {
                      <span> · {{ center.nomRed }}</span>
                    }
                  </p>
                </div>
              </div>
              <ng-icon name="lucideChevronRight" class="shrink-0 text-base text-muted-foreground" />
            </button>
          }
        }
      </div>

      <div class="border-t border-border pt-3">
        <button
          hlmBtn
          variant="ghost"
          type="button"
          class="min-h-[44px] w-full justify-center gap-2"
          (click)="backRequested.emit()"
        >
          <ng-icon name="lucideArrowLeft" class="text-base" />
          Cambiar de usuario
        </button>
      </div>
    </div>
  `,
})
export class LoginCenterSelectorComponent {
  readonly centers = input.required<readonly EssiCenter[]>();
  readonly totalCenters = input.required<number>();
  readonly searchTerm = input<string>('');

  readonly searchChanged = output<string>();
  readonly centerSelected = output<EssiCenter>();
  readonly backRequested = output<void>();

  protected onSearchInput(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.searchChanged.emit(target?.value ?? '');
  }
}
