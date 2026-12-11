import { Component, input, model } from '@angular/core';
import { Text, TextInput, View } from '@ng-native/components';
import { ESSI_PALETTE } from '@essi/theme';

@Component({
  selector: 'essi-mobile-input',
  imports: [Text, TextInput, View],
  template: `
    <view class="gap-1.5">
      @if (label().length > 0) {
        <text class="text-xs font-medium text-[var(--app-color-text-1-light-25)]">
          {{ label() }}
        </text>
      }
      <text-input
        [(value)]="value"
        [placeholder]="placeholder()"
        [placeholderTextColor]="placeholderColor"
        [editable]="!disabled()"
        [maxLength]="maxLength()"
        class="rounded-lg border border-[var(--app-color-surface-1-dark-15)] bg-[var(--app-color-surface-1-light-03)] px-3 py-2.5 text-sm text-[var(--app-color-text-1-main)]"
      />
      @if (errorText().length > 0) {
        <text class="text-xs text-[var(--app-color-error-main)]">{{ errorText() }}</text>
      }
    </view>
  `,
})
export class EssiMobileInput {
  readonly value = model<string>('');
  readonly label = input<string>('');
  readonly placeholder = input<string>('');
  readonly disabled = input<boolean>(false);
  readonly maxLength = input<number | undefined>(undefined);
  readonly errorText = input<string>('');

  protected readonly placeholderColor = ESSI_PALETTE.textLight.muted;
}
