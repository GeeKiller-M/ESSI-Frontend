import { Component, computed, input, output, signal } from '@angular/core';
import { FormField, form, maxLength, required } from '@angular/forms/signals';
import type { LoginCredentials } from '@essi/data-access/security';
import { LOGIN_LIMITS } from '@essi/feature-auth-domain';
import { EssiFormField, HlmButtonImports, HlmInputImports } from '@essi/shared-ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideArrowRight,
  lucideEye,
  lucideEyeOff,
  lucideLock,
  lucideUser,
} from '@ng-icons/lucide';

@Component({
  selector: 'essi-login-credentials-form',
  imports: [EssiFormField, FormField, HlmButtonImports, HlmInputImports, NgIcon],
  providers: [
    provideIcons({
      lucideArrowRight,
      lucideEye,
      lucideEyeOff,
      lucideLock,
      lucideUser,
    }),
  ],
  template: `
    <div class="w-full space-y-6">
      <div class="space-y-2">
        <div class="flex items-center gap-3 md:hidden">
          <img src="/assets/img/essalud.webp" alt="EsSalud" class="h-8 w-auto object-contain" />
        </div>
        <h1 class="font-heading text-2xl font-bold tracking-tight text-foreground">
          Ingreso al Sistema
        </h1>
        <p class="text-sm text-muted-foreground">
          Autenticate con tu usuario institucional para seleccionar tu centro asistencial.
        </p>
      </div>

      <form class="space-y-4" novalidate (submit)="onSubmit($event)">
        <essi-form-field
          label="Usuario institucional"
          controlId="login-username"
          [required]="true"
          [error]="usernameError()"
        >
          <div class="relative">
            <ng-icon
              name="lucideUser"
              class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-base text-muted-foreground"
            />
            <input
              hlmInput
              id="login-username"
              type="text"
              autocomplete="username"
              placeholder="Ej. MED001"
              class="min-h-[44px] w-full pl-9"
              [formField]="loginForm.username"
            />
          </div>
        </essi-form-field>

        <essi-form-field
          label="Contrasena"
          controlId="login-password"
          [required]="true"
          [error]="passwordError()"
        >
          <div class="relative">
            <ng-icon
              name="lucideLock"
              class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-base text-muted-foreground"
            />
            <input
              hlmInput
              id="login-password"
              [type]="showPassword() ? 'text' : 'password'"
              autocomplete="current-password"
              placeholder="Ingresa tu contrasena"
              class="min-h-[44px] w-full pr-11 pl-9"
              [formField]="loginForm.password"
            />
            <button
              type="button"
              data-testid="toggle-password"
              [attr.aria-label]="showPassword() ? 'Ocultar contrasena' : 'Mostrar contrasena'"
              class="absolute top-1/2 right-1.5 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              (click)="togglePasswordVisibility()"
            >
              <ng-icon [name]="showPassword() ? 'lucideEyeOff' : 'lucideEye'" class="text-base" />
            </button>
          </div>
        </essi-form-field>

        <button
          hlmBtn
          type="submit"
          class="min-h-[44px] w-full gap-2 font-semibold"
          [disabled]="submitting()"
        >
          @if (submitting()) {
            Validando acceso...
          } @else {
            Continuar
            <ng-icon name="lucideArrowRight" class="text-base" />
          }
        </button>
      </form>
    </div>
  `,
})
export class LoginCredentialsFormComponent {
  readonly submitting = input<boolean>(false);
  readonly submitted = output<LoginCredentials>();

  protected readonly showPassword = signal(false);
  private readonly submitAttempted = signal(false);
  private readonly credentialsModel = signal<LoginCredentials>({
    username: '',
    password: '',
  });

  protected readonly loginForm = form(this.credentialsModel, (schemaPath) => {
    required(schemaPath.username, { message: 'Ingresa tu usuario institucional.' });
    maxLength(schemaPath.username, LOGIN_LIMITS.usernameMax, {
      message: `Maximo ${String(LOGIN_LIMITS.usernameMax)} caracteres.`,
    });
    required(schemaPath.password, { message: 'Ingresa tu contrasena.' });
    maxLength(schemaPath.password, LOGIN_LIMITS.passwordMax, {
      message: `Maximo ${String(LOGIN_LIMITS.passwordMax)} caracteres.`,
    });
  });

  protected readonly usernameError = computed(() => {
    const field = this.loginForm.username();
    if (!field.touched() && !this.submitAttempted()) {
      return '';
    }
    return field.errors()[0]?.message ?? '';
  });

  protected readonly passwordError = computed(() => {
    const field = this.loginForm.password();
    if (!field.touched() && !this.submitAttempted()) {
      return '';
    }
    return field.errors()[0]?.message ?? '';
  });

  protected togglePasswordVisibility(): void {
    this.showPassword.update((current) => !current);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    this.submitAttempted.set(true);

    if (this.loginForm.username().invalid() || this.loginForm.password().invalid()) {
      return;
    }

    const current = this.credentialsModel();
    this.submitted.emit({
      username: current.username.trim(),
      password: current.password,
    });
  }
}
