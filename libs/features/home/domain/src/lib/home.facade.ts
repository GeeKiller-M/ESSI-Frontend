import { HttpClient } from '@angular/common/http';
import { computed, inject, Service, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthStore, type EssiCenter } from '@essi/auth';
import {
  createLogoutMutationOptions,
  createMenuOptionsQueryOptions,
  type DashboardModuleCard,
  type SideNavOption,
} from '@essi/data-access/security';
import { ESSI_NOTIFIER } from '@essi/http';
import { injectMutation, injectQuery } from '@tanstack/angular-query';
import { filterDashboardModules } from './home-filter';

export type HomeViewMode = 'cards' | 'list';
export type HomeMobileTab = 'modules' | 'quick' | 'profile';

@Service()
export class HomeFacade {
  private readonly http = inject(HttpClient);
  private readonly authStore = inject(AuthStore);
  private readonly router = inject(Router);
  private readonly notifier = inject(ESSI_NOTIFIER, { optional: true });

  private readonly searchQueryState = signal<string>('');
  private readonly viewModeState = signal<HomeViewMode>('cards');
  private readonly mobileTabState = signal<HomeMobileTab>('modules');
  private readonly inspectedCodeState = signal<string | null>(null);

  private readonly menuQuery = injectQuery(() => {
    const session = this.authStore.session();
    return createMenuOptionsQueryOptions(
      this.http,
      session?.codPerfil ?? '',
      session?.codUsuario ?? '',
    );
  });

  private readonly logoutMutation = injectMutation(() =>
    createLogoutMutationOptions(this.http),
  );

  readonly session = this.authStore.session;
  readonly selectedCenter = this.authStore.selectedCenter;
  readonly availableCenters = this.authStore.centers;
  readonly canSwitchCenter = this.authStore.canSwitchCenter;

  readonly searchQuery = this.searchQueryState.asReadonly();
  readonly viewMode = this.viewModeState.asReadonly();
  readonly mobileTab = this.mobileTabState.asReadonly();

  readonly isLoading = computed(() => this.menuQuery.isPending());
  readonly isError = computed(() => this.menuQuery.isError());
  readonly errorMessage = computed(() => {
    const err = this.menuQuery.error();
    return err instanceof Error ? err.message : 'No se pudo cargar el menu de modulos.';
  });
  readonly isLoggingOut = computed(() => this.logoutMutation.isPending());

  readonly modules = computed<readonly DashboardModuleCard[]>(
    () => this.menuQuery.data()?.cards ?? [],
  );

  readonly filteredModules = computed<readonly DashboardModuleCard[]>(() =>
    filterDashboardModules(this.modules(), this.searchQueryState()),
  );

  readonly totalSubOptions = computed(() =>
    this.modules().reduce((total, card) => total + card.optionCount, 0),
  );

  readonly inspectedModule = computed<DashboardModuleCard | null>(() => {
    const items = this.filteredModules();
    if (items.length === 0) {
      return null;
    }
    const chosenCode = this.inspectedCodeState();
    if (chosenCode === null) {
      return items[0] ?? null;
    }
    return items.find((item) => item.codOpcion === chosenCode) ?? items[0] ?? null;
  });

  updateSearchQuery(value: string): void {
    this.searchQueryState.set(value);
  }

  setViewMode(mode: HomeViewMode): void {
    this.viewModeState.set(mode);
  }

  setMobileTab(tab: HomeMobileTab): void {
    this.mobileTabState.set(tab);
  }

  inspectModule(card: DashboardModuleCard): void {
    this.inspectedCodeState.set(card.codOpcion);
  }

  openModule(card: DashboardModuleCard): void {
    this.inspectedCodeState.set(card.codOpcion);
    this.notifier?.info(
      `Modulo ${card.desOpcion}`,
      `Ruta asignada: ${card.route}. Lista para la migracion de pantalla.`,
    );
  }

  openSubOption(option: SideNavOption): void {
    if (option.route === null) {
      return;
    }
    this.notifier?.info(
      option.desOpcion,
      `Submodulo ${option.route} disponible tras migrar su dominio.`,
    );
  }

  retryMenu(): void {
    void this.menuQuery.refetch();
  }

  switchCenter(center: EssiCenter): void {
    this.authStore.selectCenter(center);
    this.notifier?.success('Centro actualizado', center.nomCentro);
  }

  async logout(): Promise<void> {
    try {
      await this.logoutMutation.mutateAsync();
    } catch {
      // Cierre local garantizado incluso si el endpoint de sesion ya expiro.
    } finally {
      this.authStore.clearSession();
      await this.router.navigateByUrl('/auth/login');
    }
  }
}
