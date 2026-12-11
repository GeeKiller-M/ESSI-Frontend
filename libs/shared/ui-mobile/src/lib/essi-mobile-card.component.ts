import { Component, input } from '@angular/core';
import { Text, View } from '@ng-native/components';

@Component({
  selector: 'essi-mobile-card',
  imports: [Text, View],
  template: `
    <view
      class="rounded-xl border border-[var(--app-color-surface-1-dark-11)] bg-[var(--app-color-surface-1-light-03)] p-4 gap-3"
    >
      @if (title().length > 0) {
        <view class="gap-1">
          <text class="text-base font-semibold text-[var(--app-color-text-1-dark-05)]">
            {{ title() }}
          </text>
          @if (subtitle().length > 0) {
            <text class="text-xs text-[var(--app-color-text-1-light-50)]">
              {{ subtitle() }}
            </text>
          }
        </view>
      }
      <ng-content />
    </view>
  `,
})
export class EssiMobileCard {
  readonly title = input<string>('');
  readonly subtitle = input<string>('');
}
