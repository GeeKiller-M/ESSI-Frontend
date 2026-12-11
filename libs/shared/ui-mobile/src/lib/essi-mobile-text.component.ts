import { Component, computed, input } from '@angular/core';
import { Text } from '@ng-native/components';

export type MobileTextTone = 'main' | 'muted' | 'primary' | 'success' | 'warning' | 'error';

const TONE_CLASSES: Record<MobileTextTone, string> = {
  main: 'text-[var(--app-color-text-1-main)]',
  muted: 'text-[var(--app-color-text-1-light-50)]',
  primary: 'text-[var(--app-color-primary-main)]',
  success: 'text-[var(--app-color-success-main)]',
  warning: 'text-[var(--app-color-warning-main)]',
  error: 'text-[var(--app-color-error-main)]',
};

@Component({
  selector: 'essi-mobile-text',
  imports: [Text],
  template: `<text [class]="textClass()"><ng-content /></text>`,
})
export class EssiMobileText {
  readonly tone = input<MobileTextTone>('main');
  readonly size = input<'xs' | 'sm' | 'base' | 'lg' | 'xl'>('sm');

  protected readonly textClass = computed(() => `text-${this.size()} ${TONE_CLASSES[this.tone()]}`);
}
