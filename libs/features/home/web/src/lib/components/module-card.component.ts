import { Component, computed, input, output, signal } from '@angular/core';
import type { DashboardModuleCard } from '@essi/data-access/security';
import type { HomeViewMode } from '@essi/feature-home-domain';
import { HlmBadgeImports, HlmButtonImports } from '@essi/shared-ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideBedDouble,
  lucideCalendarCheck,
  lucideChevronRight,
  lucideLayoutGrid,
  lucideMicroscope,
  lucidePill,
  lucideSettings,
  lucideShieldCheck,
  lucideSiren,
  lucideStethoscope,
} from '@ng-icons/lucide';

@Component({
  selector: 'essi-module-card',
  imports: [HlmBadgeImports, HlmButtonImports, NgIcon],
  providers: [
    provideIcons({
      lucideBedDouble,
      lucideCalendarCheck,
      lucideChevronRight,
      lucideLayoutGrid,
      lucideMicroscope,
      lucidePill,
      lucideSettings,
      lucideShieldCheck,
      lucideSiren,
      lucideStethoscope,
    }),
  ],
  template: `
    @if (viewMode() === 'cards') {
      <article
        class="group flex flex-col justify-between overflow-hidden rounded-xl border bg-card transition-colors"
        [class.border-primary]="selected()"
        [class.bg-accent/35]="selected()"
        [class.border-border]="!selected()"
      >
        <button
          type="button"
          [attr.data-testid]="'module-select-' + card().codOpcion"
          class="flex w-full flex-col text-left focus-visible:outline-2 focus-visible:outline-ring"
          (click)="inspected.emit(card())"
        >
          <div class="relative aspect-[16/9] w-full overflow-hidden border-b border-border bg-muted/60">
            @if (showImage()) {
              <img
                [src]="card().imageUrl"
                [alt]="card().desOpcion"
                loading="lazy"
                class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                (error)="onImageError()"
              />
            } @else {
              <div class="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/10 via-muted to-secondary/15">
                <span
                  class="flex h-12 w-12 items-center justify-center rounded-xl border border-primary/20 bg-background text-primary"
                >
                  <ng-icon [name]="card().lucideIcon" class="text-2xl" />
                </span>
              </div>
            }

            <span
              hlmBadge
              variant="secondary"
              class="absolute top-2.5 right-2.5 border border-border bg-background/90 text-[11px] tabular-nums backdrop-blur-sm"
            >
              {{ card().optionCount }} opciones
            </span>
          </div>

          <div class="space-y-1 p-3.5">
            <h2 class="line-clamp-1 font-heading text-sm font-semibold text-foreground sm:text-base">
              {{ card().desOpcion }}
            </h2>
            <p class="truncate font-mono text-[11px] text-muted-foreground">
              {{ card().route }}
            </p>
          </div>
        </button>

        <div class="flex items-center justify-between gap-2 border-t border-border px-3.5 py-2">
          <button
            hlmBtn
            variant="ghost"
            size="sm"
            type="button"
            class="min-h-[36px] text-xs font-medium text-muted-foreground"
            (click)="inspected.emit(card())"
          >
            Ver opciones
          </button>
          <button
            hlmBtn
            variant="default"
            size="sm"
            type="button"
            [attr.data-testid]="'module-open-' + card().codOpcion"
            class="min-h-[36px] gap-1 text-xs font-semibold"
            (click)="opened.emit(card())"
          >
            Ingresar
            <ng-icon name="lucideChevronRight" class="text-sm" />
          </button>
        </div>
      </article>
    } @else {
      <div
        class="flex min-h-[56px] items-center justify-between gap-3 rounded-lg border bg-card px-3.5 py-2.5 transition-colors"
        [class.border-primary]="selected()"
        [class.bg-accent/35]="selected()"
        [class.border-border]="!selected()"
      >
        <button
          type="button"
          [attr.data-testid]="'module-select-' + card().codOpcion"
          class="flex min-w-0 flex-1 items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-ring"
          (click)="inspected.emit(card())"
        >
          <span class="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted text-primary">
            @if (showImage()) {
              <img
                [src]="card().imageUrl"
                [alt]="card().desOpcion"
                loading="lazy"
                class="h-full w-full object-cover"
                (error)="onImageError()"
              />
            } @else {
              <ng-icon [name]="card().lucideIcon" class="text-lg" />
            }
          </span>
          <div class="min-w-0">
            <p class="truncate text-sm font-semibold text-foreground">{{ card().desOpcion }}</p>
            <p class="truncate text-xs text-muted-foreground tabular-nums">
              {{ card().optionCount }} opciones · {{ card().route }}
            </p>
          </div>
        </button>

        <button
          hlmBtn
          variant="outline"
          size="sm"
          type="button"
          [attr.data-testid]="'module-open-' + card().codOpcion"
          class="min-h-[40px] shrink-0 gap-1 text-xs"
          (click)="opened.emit(card())"
        >
          Abrir
          <ng-icon name="lucideChevronRight" class="text-sm" />
        </button>
      </div>
    }
  `,
})
export class ModuleCardComponent {
  readonly card = input.required<DashboardModuleCard>();
  readonly viewMode = input<HomeViewMode>('cards');
  readonly selected = input<boolean>(false);

  readonly inspected = output<DashboardModuleCard>();
  readonly opened = output<DashboardModuleCard>();

  private readonly failedImageUrl = signal<string | null>(null);

  protected readonly showImage = computed(() => {
    const url = this.card().imageUrl;
    return url !== null && url.length > 0 && this.failedImageUrl() !== url;
  });

  protected onImageError(): void {
    this.failedImageUrl.set(this.card().imageUrl);
  }
}
