import { Component, input } from '@angular/core';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmSeparatorImports } from '@spartan-ng/helm/separator';

@Component({
  selector: 'essi-page-shell',
  imports: [HlmBadgeImports, HlmSeparatorImports],
  template: `
    <main class="min-h-screen bg-background text-foreground">
      <section class="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 py-5 md:px-6">
        <header class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div class="flex flex-col gap-1">
            <div class="flex items-center gap-2.5">
              <h1 class="text-xl font-bold tracking-tight text-foreground md:text-2xl">
                {{ title() }}
              </h1>
              @if (badge().length > 0) {
                <span hlmBadge variant="secondary">{{ badge() }}</span>
              }
            </div>
            @if (subtitle().length > 0) {
              <p class="text-sm text-muted-foreground">{{ subtitle() }}</p>
            }
          </div>
          <div class="flex items-center gap-2">
            <ng-content select="[essiPageActions]" />
          </div>
        </header>

        <hlm-separator />

        <div class="flex flex-col gap-4">
          <ng-content />
        </div>
      </section>
    </main>
  `,
})
export class EssiPageShell {
  readonly title = input.required<string>();
  readonly subtitle = input<string>('');
  readonly badge = input<string>('');
}
