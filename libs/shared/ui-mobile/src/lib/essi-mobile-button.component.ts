import { Component, computed, input, output } from '@angular/core';
import { Pressable, Text } from '@ng-native/components';

export type MobileButtonVariant = 'primary' | 'secondary' | 'outline' | 'destructive';

const CONTAINER_CLASSES: Record<MobileButtonVariant, string> = {
  primary: 'bg-[var(--app-color-primary-main)] border-transparent',
  secondary: 'bg-[var(--app-color-secondary-main)] border-transparent',
  outline: 'bg-[var(--app-color-surface-1-light-03)] border-[var(--app-color-surface-1-dark-15)]',
  destructive: 'bg-[var(--app-color-error-main)] border-transparent',
};

const LABEL_CLASSES: Record<MobileButtonVariant, string> = {
  primary: 'text-[var(--app-color-general-white-main)]',
  secondary: 'text-[var(--app-color-general-white-main)]',
  outline: 'text-[var(--app-color-text-1-main)]',
  destructive: 'text-[var(--app-color-general-white-main)]',
};

@Component({
  selector: 'essi-mobile-button',
  imports: [Pressable, Text],
  template: `
    <pressable
      accessibilityRole="button"
      [disabled]="disabled()"
      [class]="containerClass()"
      (press)="handlePress()"
    >
      <text [class]="labelClass()">{{ label() }}</text>
    </pressable>
  `,
})
export class EssiMobileButton {
  readonly label = input.required<string>();
  readonly variant = input<MobileButtonVariant>('primary');
  readonly disabled = input<boolean>(false);
  readonly pressed = output<void>();

  protected readonly containerClass = computed(() => {
    const base = 'items-center justify-center rounded-lg border px-4 py-3';
    const state = this.disabled() ? 'opacity-50' : 'opacity-100';
    return `${base} ${CONTAINER_CLASSES[this.variant()]} ${state}`;
  });

  protected readonly labelClass = computed(
    () => `text-sm font-semibold ${LABEL_CLASSES[this.variant()]}`,
  );

  protected handlePress(): void {
    if (!this.disabled()) {
      this.pressed.emit();
    }
  }
}
