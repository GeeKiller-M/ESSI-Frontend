import { Component, inject, signal } from '@angular/core';
import type { DashboardModuleCard } from '@essi/data-access/security';
import { HomeFacade } from '@essi/feature-home-domain';
import {
  EssiEmptyState,
  HlmBadgeImports,
  HlmButtonImports,
  HlmSkeletonImports,
} from '@essi/shared-ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideAlertCircle,
  lucideBuilding2,
  lucideChevronRight,
  lucideFileText,
  lucideLayoutGrid,
  lucideList,
  lucideLogOut,
  lucideRefreshCw,
  lucideX,
} from '@ng-icons/lucide';
import { HomeTopBarComponent } from './components/home-top-bar.component';
import { MobileBottomNavComponent } from './components/mobile-bottom-nav.component';
import { ModuleCardComponent } from './components/module-card.component';
import { ModulePreviewPanelComponent } from './components/module-preview-panel.component';

@Component({
  selector: 'essi-home-page',
  imports: [
    EssiEmptyState,
    HlmBadgeImports,
    HlmButtonImports,
    HlmSkeletonImports,
    HomeTopBarComponent,
    MobileBottomNavComponent,
    ModuleCardComponent,
    ModulePreviewPanelComponent,
    NgIcon,
  ],
  providers: [
    HomeFacade,
    provideIcons({
      lucideAlertCircle,
      lucideBuilding2,
      lucideChevronRight,
      lucideFileText,
      lucideLayoutGrid,
      lucideList,
      lucideLogOut,
      lucideRefreshCw,
      lucideX,
    }),
  ],
  template: `
    <div class="flex h-dvh w-screen flex-col overflow-hidden bg-background">
      <essi-home-top-bar
        [session]="facade.session()"
        [selectedCenter]="facade.selectedCenter()"
        [searchQuery]="facade.searchQuery()"
        [loggingOut]="facade.isLoggingOut()"
        (searchChanged)="facade.updateSearchQuery($event)"
        (logoutRequested)="onLogout()"
      />

      <div class="flex min-h-0 flex-1 overflow-hidden">
        <main class="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          <div class="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border bg-background px-4 py-3 sm:px-6">
            <div>
              <h1 class="font-heading text-lg font-bold tracking-tight text-foreground sm:text-xl">
                Modulos Generales
              </h1>
              <p class="text-xs text-muted-foreground tabular-nums">
                {{ facade.filteredModules().length }} modulos · {{ facade.totalSubOptions() }} accesos
              </p>
            </div>

            <div
              role="group"
              aria-label="Modo de vista"
              class="inline-flex rounded-lg border border-border bg-muted p-0.5"
            >
              <button
                type="button"
                data-testid="view-mode-cards"
                class="inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-3 text-xs font-medium transition-colors"
                [class.bg-background]="facade.viewMode() === 'cards'"
                [class.text-foreground]="facade.viewMode() === 'cards'"
                [class.shadow-xs]="facade.viewMode() === 'cards'"
                [class.text-muted-foreground]="facade.viewMode() !== 'cards'"
                (click)="facade.setViewMode('cards')"
              >
                <ng-icon name="lucideLayoutGrid" class="text-sm" />
                Tarjetas
              </button>
              <button
                type="button"
                data-testid="view-mode-list"
                class="inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-3 text-xs font-medium transition-colors"
                [class.bg-background]="facade.viewMode() === 'list'"
                [class.text-foreground]="facade.viewMode() === 'list'"
                [class.shadow-xs]="facade.viewMode() === 'list'"
                [class.text-muted-foreground]="facade.viewMode() !== 'list'"
                (click)="facade.setViewMode('list')"
              >
                <ng-icon name="lucideList" class="text-sm" />
                Lista
              </button>
            </div>
          </div>

          <div class="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
            @if (facade.mobileTab() === 'profile') {
              <section class="mx-auto max-w-md space-y-4 md:hidden">
                <div class="rounded-xl border border-border bg-card p-4">
                  <p class="text-sm font-semibold text-foreground">
                    {{ facade.session()?.fullName ?? 'Usuario EsSalud' }}
                  </p>
                  <p class="text-xs text-muted-foreground">
                    {{ facade.session()?.nomPerfil ?? 'Perfil asistencial' }} ·
                    {{ facade.session()?.codUsuario }}
                  </p>
                  @if (facade.selectedCenter() !== null) {
                    <p class="mt-2 flex items-center gap-1.5 text-xs text-primary">
                      <ng-icon name="lucideBuilding2" class="text-sm" />
                      {{ facade.selectedCenter()?.nomCentro }}
                    </p>
                  }
                </div>

                @if (facade.canSwitchCenter()) {
                  <div class="space-y-2 rounded-xl border border-border bg-card p-4">
                    <p class="text-xs font-semibold text-foreground">Cambiar centro asistencial</p>
                    @for (center of facade.availableCenters(); track center.codCentro) {
                      <button
                        type="button"
                        class="flex min-h-[44px] w-full items-center justify-between rounded-lg border border-border px-3 text-left text-xs font-medium"
                        [class.border-primary]="facade.selectedCenter()?.codCentro === center.codCentro"
                        (click)="facade.switchCenter(center)"
                      >
                        <span class="truncate">{{ center.nomCentro }}</span>
                        <span class="tabular-nums text-muted-foreground">#{{ center.codCentro }}</span>
                      </button>
                    }
                  </div>
                }

                <button
                  hlmBtn
                  variant="destructive"
                  type="button"
                  class="min-h-[44px] w-full gap-2"
                  (click)="onLogout()"
                >
                  <ng-icon name="lucideLogOut" class="text-base" />
                  Cerrar sesion
                </button>
              </section>
            } @else if (facade.mobileTab() === 'quick') {
              <section class="space-y-3 md:hidden">
                @if (facade.inspectedModule() !== null) {
                  <div class="rounded-xl border border-border bg-card p-4">
                    <h2 class="font-heading text-base font-semibold text-foreground">
                      {{ facade.inspectedModule()?.desOpcion }}
                    </h2>
                    <div class="mt-3 space-y-2">
                      @for (opt of facade.inspectedModule()?.subOptions ?? []; track opt.codOpcion) {
                        <button
                          type="button"
                          class="flex min-h-[44px] w-full items-center justify-between rounded-lg border border-border px-3 text-left text-xs font-medium"
                          (click)="facade.openSubOption(opt)"
                        >
                          <span class="truncate">{{ opt.desOpcion }}</span>
                          <ng-icon name="lucideChevronRight" class="text-sm text-muted-foreground" />
                        </button>
                      }
                    </div>
                  </div>
                } @else {
                  <essi-empty-state
                    title="Selecciona un modulo"
                    description="Toca cualquier modulo para inspeccionar sus accesos rapidos."
                  />
                }
              </section>
            } @else {
              @if (facade.isLoading()) {
                <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  @for (item of skeletonPlaceholders; track item) {
                    <div class="space-y-2.5 rounded-xl border border-border bg-card p-3">
                      <div hlmSkeleton class="aspect-[16/9] w-full rounded-lg"></div>
                      <div hlmSkeleton class="h-4 w-2/3"></div>
                      <div hlmSkeleton class="h-3 w-1/2"></div>
                    </div>
                  }
                </div>
              } @else if (facade.isError()) {
                <div
                  class="mx-auto flex max-w-md flex-col items-center gap-3 rounded-xl border border-destructive/40 bg-destructive/5 p-6 text-center"
                >
                  <ng-icon name="lucideAlertCircle" class="text-2xl text-destructive" />
                  <h2 class="font-heading text-base font-semibold text-foreground">
                    Error al cargar modulos
                  </h2>
                  <p class="text-xs text-muted-foreground">{{ facade.errorMessage() }}</p>
                  <button
                    hlmBtn
                    variant="outline"
                    type="button"
                    data-testid="retry-menu"
                    class="min-h-[44px] gap-2"
                    (click)="facade.retryMenu()"
                  >
                    <ng-icon name="lucideRefreshCw" class="text-sm" />
                    Reintentar
                  </button>
                </div>
              } @else if (facade.filteredModules().length === 0) {
                <essi-empty-state
                  title="Sin modulos disponibles"
                  description="No se encontraron modulos asignados a tu perfil o filtro actual."
                  [actionLabel]="facade.searchQuery().length > 0 ? 'Limpiar busqueda' : ''"
                  (action)="facade.updateSearchQuery('')"
                />
              } @else {
                @if (facade.viewMode() === 'cards') {
                  <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    @for (card of facade.filteredModules(); track card.codOpcion) {
                      <essi-module-card
                        [card]="card"
                        viewMode="cards"
                        [selected]="facade.inspectedModule()?.codOpcion === card.codOpcion"
                        (inspected)="onInspectCard($event)"
                        (opened)="facade.openModule($event)"
                      />
                    }
                  </div>
                } @else {
                  <div class="space-y-2">
                    @for (card of facade.filteredModules(); track card.codOpcion) {
                      <essi-module-card
                        [card]="card"
                        viewMode="list"
                        [selected]="facade.inspectedModule()?.codOpcion === card.codOpcion"
                        (inspected)="onInspectCard($event)"
                        (opened)="facade.openModule($event)"
                      />
                    }
                  </div>
                }
              }
            }
          </div>
        </main>

        <essi-module-preview-panel
          class="hidden w-80 shrink-0 lg:block xl:w-96"
          [module]="facade.inspectedModule()"
          [centers]="facade.availableCenters()"
          [selectedCenter]="facade.selectedCenter()"
          [canSwitchCenter]="facade.canSwitchCenter()"
          (moduleOpened)="facade.openModule($event)"
          (subOptionSelected)="facade.openSubOption($event)"
          (centerSwitched)="facade.switchCenter($event)"
        />
      </div>

      @if (mobileSheetOpen() && facade.inspectedModule() !== null) {
        <div
          class="fixed inset-0 z-40 bg-black/45 md:hidden"
          aria-hidden="true"
          (click)="closeMobileSheet()"
        ></div>
        <section
          role="dialog"
          aria-modal="true"
          class="fixed inset-x-0 bottom-0 z-50 max-h-[75dvh] overflow-y-auto rounded-t-2xl border-t border-border bg-card p-4 shadow-xl md:hidden"
        >
          <div class="mb-3 flex items-center justify-between gap-2 border-b border-border pb-2.5">
            <h2 class="truncate font-heading text-base font-semibold text-foreground">
              {{ facade.inspectedModule()?.desOpcion }}
            </h2>
            <button
              hlmBtn
              variant="ghost"
              size="icon"
              type="button"
              aria-label="Cerrar detalle"
              class="min-h-[44px] min-w-[44px]"
              (click)="closeMobileSheet()"
            >
              <ng-icon name="lucideX" class="text-base" />
            </button>
          </div>
          <div class="space-y-2">
            @for (opt of facade.inspectedModule()?.subOptions ?? []; track opt.codOpcion) {
              <button
                type="button"
                class="flex min-h-[44px] w-full items-center justify-between rounded-lg border border-border px-3 text-left text-sm"
                (click)="facade.openSubOption(opt); closeMobileSheet()"
              >
                <span class="flex items-center gap-2 truncate">
                  <ng-icon name="lucideFileText" class="text-primary" />
                  <span class="truncate">{{ opt.desOpcion }}</span>
                </span>
                <ng-icon name="lucideChevronRight" class="text-muted-foreground" />
              </button>
            }
          </div>
        </section>
      }

      <essi-mobile-bottom-nav
        [activeTab]="facade.mobileTab()"
        (tabChanged)="facade.setMobileTab($event)"
      />
    </div>
  `,
})
export class HomePage {
  protected readonly facade = inject(HomeFacade);
  protected readonly skeletonPlaceholders = [1, 2, 3, 4, 5, 6] as const;
  protected readonly mobileSheetOpen = signal(false);

  protected onInspectCard(card: DashboardModuleCard): void {
    this.facade.inspectModule(card);
    if (card.subOptions.length > 0 && typeof window !== 'undefined' && window.innerWidth < 768) {
      this.mobileSheetOpen.set(true);
    }
  }

  protected closeMobileSheet(): void {
    this.mobileSheetOpen.set(false);
  }

  protected onLogout(): void {
    void this.facade.logout();
  }
}
