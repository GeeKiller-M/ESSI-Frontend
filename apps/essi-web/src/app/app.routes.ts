import type { Routes } from '@angular/router';

export const APP_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/health/health.page').then((m) => m.HealthPage),
    title: 'ESSI — Base Arquitectura v2',
  },
  {
    path: '**',
    redirectTo: '',
  },
];
