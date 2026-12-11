import { Component, input, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideInbox } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';

@Component({
  selector: 'essi-empty-state',
  imports: [HlmButtonImports, HlmCardImports, NgIcon],
  providers: [provideIcons({ lucideInbox })],
  template: `
    <section
      hlmCard
      class="items-center justify-center border-dashed border-border bg-muted/40 py-8 text-center"
    >
      <div hlmCardContent class="flex flex-col items-center gap-2.5">
        <ng-icon [name]="icon()" class="text-2xl text-muted-foreground" />
        <h3 class="text-sm font-semibold text-foreground">{{ title() }}</h3>
        @if (description().length > 0) {
          <p class="max-w-md text-xs text-muted-foreground">{{ description() }}</p>
        }
        @if (actionLabel().length > 0) {
          <button hlmBtn variant="outline" size="sm" type="button" (click)="action.emit()">
            {{ actionLabel() }}
          </button>
        }
      </div>
    </section>
  `,
})
export class EssiEmptyState {
  readonly title = input.required<string>();
  readonly description = input<string>('');
  readonly icon = input<string>('lucideInbox');
  readonly actionLabel = input<string>('');
  readonly action = output<void>();
}
