import { Component, input, output } from '@angular/core';
import type { EssiCenter } from '@essi/auth';
import type { DashboardModuleCard, SideNavOption } from '@essi/data-access/security';
import { EssiEmptyState, HlmBadgeImports, HlmButtonImports } from '@essi/shared-ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideBuilding2,
  lucideChevronRight,
  lucideFileText,
  lucideFolder,
} from '@ng-icons/lucide';

@Component({
  selector: 'essi-module-preview-panel',
  imports: [EssiEmptyState, HlmBadgeImports, HlmButtonImports, NgIcon],
  providers: [
    provideIcons({
      lucideBuilding2,
      lucideChevronRight,
      lucideFileText,
      lucideFolder,
    }),
  ],
  template: `
    <aside
      class="flex h-full flex-col overflow-hidden border-l border-border bg-card"
      aria-label="Detalle del modulo seleccionado"
    >
      <div class="border-b border-border px-4 py-3">
        @if (module() !== null) {
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <h2 class="truncate font-heading text-base font-semibold text-foreground">
                {{ module()?.desOpcion }}
              </h2>
              <p class="truncate font-mono text-xs text-muted-foreground">
                {{ module()?.route }}
              </p>
            </div>
            <span hlmBadge variant="secondary" class="shrink-0 tabular-nums">
              {{ module()?.optionCount ?? 0 }} opt.
            </span>
          </div>
        } @else {
          <h2 class="font-heading text-base font-semibold text-foreground">Vista previa</h2>
          <p class="text-xs text-muted-foreground">Selecciona un modulo para explorar accesos.</p>
        }
      </div>

      <div class="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
        @if (module() !== null) {
          @if ((module()?.subOptions ?? []).length === 0) {
            <essi-empty-state
              title="Acceso directo"
              description="Este modulo abre su vista principal sin submenus secundarios."
              actionLabel="Abrir modulo"
              (action)="openActiveModule()"
            />
          } @else {
            <div class="space-y-1.5">
              @for (option of module()?.subOptions ?? []; track option.codOpcion) {
                <div class="space-y-1">
                  @if (option.opcionesHijas.length === 0) {
                    <button
                      type="button"
                      class="flex min-h-[40px] w-full items-center justify-between gap-2 rounded-lg border border-border px-3 py-2 text-left text-xs font-medium text-foreground transition-colors hover:border-primary/50 hover:bg-accent"
                      (click)="subOptionSelected.emit(option)"
                    >
                      <span class="flex min-w-0 items-center gap-2">
                        <ng-icon name="lucideFileText" class="shrink-0 text-sm text-primary" />
                        <span class="truncate">{{ option.desOpcion }}</span>
                      </span>
                      <ng-icon name="lucideChevronRight" class="shrink-0 text-sm text-muted-foreground" />
                    </button>
                  } @else {
                    <div class="rounded-lg border border-border bg-muted/35 p-2.5">
                      <p class="mb-1.5 flex items-center gap-2 text-xs font-semibold text-foreground">
                        <ng-icon name="lucideFolder" class="text-sm text-primary" />
                        <span class="truncate">{{ option.desOpcion }}</span>
                      </p>
                      <div class="space-y-1 border-l border-border pl-2.5">
                        @for (child of option.opcionesHijas; track child.codOpcion) {
                          <button
                            type="button"
                            class="flex min-h-[36px] w-full items-center justify-between gap-2 rounded-md px-2 py-1 text-left text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                            (click)="subOptionSelected.emit(child)"
                          >
                            <span class="truncate">{{ child.desOpcion }}</span>
                            <ng-icon name="lucideChevronRight" class="shrink-0 text-xs" />
                          </button>
                        }
                      </div>
                    </div>
                  }
                </div>
              }
            </div>
          }
        }

        @if (canSwitchCenter()) {
          <div class="space-y-2 border-t border-border pt-4">
            <p class="flex items-center gap-1.5 text-xs font-semibold text-foreground">
              <ng-icon name="lucideBuilding2" class="text-sm text-primary" />
              Cambio rapido de centro
            </p>
            <div class="space-y-1.5">
              @for (center of centers(); track center.codCentro) {
                <button
                  type="button"
                  class="flex min-h-[40px] w-full items-center justify-between gap-2 rounded-lg border px-3 py-1.5 text-left text-xs transition-colors"
                  [class.border-primary]="selectedCenter()?.codCentro === center.codCentro"
                  [class.bg-accent]="selectedCenter()?.codCentro === center.codCentro"
                  [class.border-border]="selectedCenter()?.codCentro !== center.codCentro"
                  (click)="centerSwitched.emit(center)"
                >
                  <span class="truncate font-medium text-foreground">{{ center.nomCentro }}</span>
                  <span class="shrink-0 text-[11px] text-muted-foreground tabular-nums">
                    #{{ center.codCentro }}
                  </span>
                </button>
              }
            </div>
          </div>
        }
      </div>
    </aside>
  `,
})
export class ModulePreviewPanelComponent {
  readonly module = input<DashboardModuleCard | null>(null);
  readonly centers = input<readonly EssiCenter[]>([]);
  readonly selectedCenter = input<EssiCenter | null>(null);
  readonly canSwitchCenter = input<boolean>(false);

  readonly moduleOpened = output<DashboardModuleCard>();
  readonly subOptionSelected = output<SideNavOption>();
  readonly centerSwitched = output<EssiCenter>();

  protected openActiveModule(): void {
    const active = this.module();
    if (active !== null) {
      this.moduleOpened.emit(active);
    }
  }
}
