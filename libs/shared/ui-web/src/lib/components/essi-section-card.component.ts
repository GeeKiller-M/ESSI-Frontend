import { Component, input } from '@angular/core';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmCardImports } from '@spartan-ng/helm/card';

@Component({
  selector: 'essi-section-card',
  imports: [HlmBadgeImports, HlmCardImports],
  template: `
    <section hlmCard [size]="compact() ? 'sm' : 'default'" class="border-border bg-card shadow-xs">
      @if (title().length > 0 || subtitle().length > 0 || badge().length > 0) {
        <header hlmCardHeader>
          <div class="flex items-center justify-between gap-2">
            @if (title().length > 0) {
              <h2 hlmCardTitle>{{ title() }}</h2>
            }
            @if (badge().length > 0) {
              <span hlmBadge variant="outline">{{ badge() }}</span>
            }
          </div>
          @if (subtitle().length > 0) {
            <p hlmCardDescription>{{ subtitle() }}</p>
          }
          <div hlmCardAction>
            <ng-content select="[essiCardAction]" />
          </div>
        </header>
      }

      <div hlmCardContent class="flex flex-col gap-3">
        <ng-content />
      </div>

      <footer hlmCardFooter>
        <ng-content select="[essiCardFooter]" />
      </footer>
    </section>
  `,
})
export class EssiSectionCard {
  readonly title = input<string>('');
  readonly subtitle = input<string>('');
  readonly badge = input<string>('');
  readonly compact = input<boolean>(false);
}
