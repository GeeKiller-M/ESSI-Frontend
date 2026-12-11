import type { Routes } from '@angular/router';
import { guestOnlyGuard, sessionGuard } from '@essi/auth';

export const APP_ROUTES: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'auth/login',
  },
  {
    path: 'auth',
    canActivate: [guestOnlyGuard],
    loadChildren: () => import('@essi/feature-auth-web').then((m) => m.AUTH_ROUTES),
  },
  {
    path: 'home',
    canActivate: [sessionGuard],
    loadChildren: () => import('@essi/feature-home-web').then((m) => m.HOME_ROUTES),
  },
  {
    path: 'health',
    loadComponent: () => import('./pages/health/health.page').then((m) => m.HealthPage),
    title: 'ESSI — Diagnostico Base Arquitectura v2',
  },
  {
    path: '**',
    redirectTo: 'home',
  },
];
