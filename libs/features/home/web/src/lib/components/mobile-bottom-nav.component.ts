import { Component, input, output } from '@angular/core';
import type { HomeMobileTab } from '@essi/feature-home-domain';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideLayoutGrid, lucideList, lucideUser } from '@ng-icons/lucide';

@Component({
  selector: 'essi-mobile-bottom-nav',
  imports: [NgIcon],
  providers: [provideIcons({ lucideLayoutGrid, lucideList, lucideUser })],
  template: `
    <nav
      aria-label="Navegacion principal movil"
      class="grid shrink-0 grid-cols-3 border-t border-border bg-card px-2 py-1 md:hidden"
    >
      <button
        type="button"
        data-testid="mobile-tab-modules"
        class="flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1 text-[11px] font-medium transition-colors"
        [class.bg-accent]="activeTab() === 'modules'"
        [class.text-primary]="activeTab() === 'modules'"
        [class.text-muted-foreground]="activeTab() !== 'modules'"
        (click)="tabChanged.emit('modules')"
      >
        <ng-icon name="lucideLayoutGrid" class="text-base" />
        <span>Modulos</span>
      </button>

      <button
        type="button"
        data-testid="mobile-tab-quick"
        class="flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1 text-[11px] font-medium transition-colors"
        [class.bg-accent]="activeTab() === 'quick'"
        [class.text-primary]="activeTab() === 'quick'"
        [class.text-muted-foreground]="activeTab() !== 'quick'"
        (click)="tabChanged.emit('quick')"
      >
        <ng-icon name="lucideList" class="text-base" />
        <span>Accesos</span>
      </button>

      <button
        type="button"
        data-testid="mobile-tab-profile"
        class="flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1 text-[11px] font-medium transition-colors"
        [class.bg-accent]="activeTab() === 'profile'"
        [class.text-primary]="activeTab() === 'profile'"
        [class.text-muted-foreground]="activeTab() !== 'profile'"
        (click)="tabChanged.emit('profile')"
      >
        <ng-icon name="lucideUser" class="text-base" />
        <span>Perfil</span>
      </button>
    </nav>
  `,
})
export class MobileBottomNavComponent {
  readonly activeTab = input.required<HomeMobileTab>();
  readonly tabChanged = output<HomeMobileTab>();
}
