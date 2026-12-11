import { Component, inject } from '@angular/core';
import type { EssiCenter } from '@essi/auth';
import type { LoginCredentials } from '@essi/data-access/security';
import { AuthFacade } from '@essi/feature-auth-domain';
import { LoginBrandPanelComponent } from './components/login-brand-panel.component';
import { LoginCenterSelectorComponent } from './components/login-center-selector.component';
import { LoginCredentialsFormComponent } from './components/login-credentials-form.component';

@Component({
  selector: 'essi-login-page',
  imports: [
    LoginBrandPanelComponent,
    LoginCenterSelectorComponent,
    LoginCredentialsFormComponent,
  ],
  providers: [AuthFacade],
  template: `
    <main class="grid h-dvh w-screen grid-cols-1 overflow-hidden bg-background md:grid-cols-12">
      <essi-login-brand-panel class="hidden md:col-span-6 md:block lg:col-span-7" />

      <section
        class="flex h-full flex-col justify-between overflow-y-auto px-5 py-6 sm:px-10 md:col-span-6 md:px-10 lg:col-span-5 lg:px-14"
      >
        <div class="hidden items-center justify-between md:flex">
          <img src="/assets/img/essalud.webp" alt="EsSalud" class="h-7 w-auto object-contain" />
          <span class="text-xs font-medium text-muted-foreground tabular-nums">ESSI v2.0</span>
        </div>

        <div class="mx-auto my-auto w-full max-w-md py-4">
          @if (facade.step() === 'credentials') {
            <essi-login-credentials-form
              [submitting]="facade.isSubmitting()"
              (submitted)="onCredentialsSubmitted($event)"
            />
          } @else {
            <essi-login-center-selector
              [centers]="facade.filteredCenters()"
              [totalCenters]="facade.totalCenters()"
              [searchTerm]="facade.centerSearch()"
              (searchChanged)="facade.updateCenterSearch($event)"
              (centerSelected)="onCenterSelected($event)"
              (backRequested)="facade.goBackToCredentials()"
            />
          }
        </div>

        <footer class="border-t border-border pt-3 text-center text-xs text-muted-foreground">
          Seguro Social de Salud del Peru · Gerencia Central de Tecnologias de Informacion
        </footer>
      </section>
    </main>
  `,
})
export class LoginPage {
  protected readonly facade = inject(AuthFacade);

  protected onCredentialsSubmitted(credentials: LoginCredentials): void {
    void this.facade.submitCredentials(credentials);
  }

  protected onCenterSelected(center: EssiCenter): void {
    void this.facade.chooseCenter(center);
  }
}
