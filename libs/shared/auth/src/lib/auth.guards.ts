import { inject } from '@angular/core';
import { type CanActivateChildFn, type CanActivateFn, Router } from '@angular/router';
import { AuthStore } from './auth.store';

export const sessionGuard: CanActivateFn = () => {
  const authStore = inject(AuthStore);
  const router = inject(Router);
  if (!authStore.isAuthenticated()) {
    return router.createUrlTree(['/auth/login']);
  }
  return true;
};

export const guestOnlyGuard: CanActivateFn = () => {
  const authStore = inject(AuthStore);
  const router = inject(Router);
  if (authStore.isAuthenticated()) {
    return router.createUrlTree(['/home']);
  }
  return true;
};

export const menuPermissionGuard: CanActivateChildFn = (childRoute) => {
  const authStore = inject(AuthStore);
  const router = inject(Router);
  const required = childRoute.data['permission'] as unknown;
  if (typeof required !== 'string' || required.trim().length === 0) {
    return true;
  }
  if (!authStore.hasPermission(required)) {
    return router.createUrlTree(['/forbidden']);
  }
  return true;
};
