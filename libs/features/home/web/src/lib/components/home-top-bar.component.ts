import { Component, input, output } from '@angular/core';
import type { EssiCenter, EssiUserSession } from '@essi/auth';
import { HlmBadgeImports, HlmButtonImports, HlmInputImports } from '@essi/shared-ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBuilding2, lucideLogOut, lucideSearch, lucideUser } from '@ng-icons/lucide';

@Component({
  selector: 'essi-home-top-bar',
  imports: [HlmBadgeImports, HlmButtonImports, HlmInputImports, NgIcon],
  providers: [provideIcons({ lucideBuilding2, lucideLogOut, lucideSearch, lucideUser })],
  template: `
    <header
      class="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-4 py-2.5 sm:px-6"
    >
      <div class="flex min-w-0 items-center gap-3">
        <img src="/assets/img/essalud.webp" alt="EsSalud" class="h-7 w-auto shrink-0 object-contain" />
        <div class="hidden h-5 w-px bg-border sm:block"></div>
        <div class="min-w-0">
          <div class="flex items-center gap-2">
            <span class="truncate text-sm font-semibold text-foreground">
              {{ session()?.fullName ?? 'Profesional EsSalud' }}
            </span>
            @if ((session()?.nomPerfil ?? '').length > 0) {
              <span hlmBadge variant="secondary" class="hidden sm:inline-flex">
                {{ session()?.nomPerfil }}
              </span>
            }
          </div>
          @if (selectedCenter() !== null) {
            <p class="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
              <ng-icon name="lucideBuilding2" class="shrink-0 text-xs text-primary" />
              <span class="truncate">{{ selectedCenter()?.nomCentro }}</span>
            </p>
          }
        </div>
      </div>

      <div class="flex flex-1 items-center justify-end gap-2 sm:flex-initial">
        <div class="relative w-full max-w-xs sm:w-64 md:w-72">
          <ng-icon
            name="lucideSearch"
            class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted-foreground"
          />
          <input
            hlmInput
            type="search"
            aria-label="Buscar modulo o subopcion"
            placeholder="Buscar modulo..."
            class="min-h-[40px] w-full pl-9 text-sm"
            [value]="searchQuery()"
            (input)="onSearch($event)"
          />
        </div>

        <button
          hlmBtn
          variant="outline"
          size="sm"
          type="button"
          data-testid="logout-btn"
          aria-label="Cerrar sesion"
          class="min-h-[40px] shrink-0 gap-1.5"
          [disabled]="loggingOut()"
          (click)="logoutRequested.emit()"
        >
          <ng-icon name="lucideLogOut" class="text-sm" />
          <span class="hidden md:inline">Salir</span>
        </button>
      </div>
    </header>
  `,
})
export class HomeTopBarComponent {
  readonly session = input<EssiUserSession | null>(null);
  readonly selectedCenter = input<EssiCenter | null>(null);
  readonly searchQuery = input<string>('');
  readonly loggingOut = input<boolean>(false);

  readonly searchChanged = output<string>();
  readonly logoutRequested = output<void>();

  protected onSearch(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.searchChanged.emit(target?.value ?? '');
  }
}
