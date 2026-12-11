import { Component, inject, signal } from '@angular/core';
import { StatusBar } from '@ng-native/device';
import { ESSI_ENV } from '@essi/env';
import {
  EssiMobileButton,
  EssiMobileCard,
  EssiMobileScreen,
  EssiMobileText,
} from '@essi/shared-ui-mobile';

@Component({
  imports: [EssiMobileButton, EssiMobileCard, EssiMobileScreen, EssiMobileText],
  selector: 'app-root',
  template: `
    <essi-mobile-screen>
      <essi-mobile-card
        [title]="appName"
        subtitle="Base Angular Native + Tailwind v4 + Paleta Essalud"
      >
        <essi-mobile-text tone="muted">
          Entorno activo: {{ envMode }} · Microservicios configurados: 9
        </essi-mobile-text>
        <essi-mobile-button
          [label]="'Verificacion activa (' + count() + ')'"
          (pressed)="increment()"
        />
      </essi-mobile-card>
    </essi-mobile-screen>
  `,
  styles: `
    :host {
      flex: 1;
    }
  `,
})
export class App {
  protected readonly appName = ESSI_ENV.appName;
  protected readonly envMode = ESSI_ENV.envMode;
  protected readonly count = signal(0);

  constructor() {
    inject(StatusBar).set({ style: 'auto' });
  }

  protected increment(): void {
    this.count.update((value) => value + 1);
  }
}
