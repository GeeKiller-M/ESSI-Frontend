import type { Routes } from '@angular/router';
import { LoginPage } from './login.page';

export const AUTH_ROUTES: Routes = [
  {
    path: 'login',
    component: LoginPage,
    title: 'ESSI — Iniciar Sesion',
  },
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'login',
  },
];
