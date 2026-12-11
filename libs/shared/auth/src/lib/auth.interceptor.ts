import { type HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { getAllServiceBaseUrls } from '@essi/env';
import { API_ROUTES } from '@essi/http';
import { AuthStore } from './auth.store';

function normalizeUrl(url: string): string {
  return url.trim().replace(/\/+$/, '');
}

function isManagedApiUrl(url: string): boolean {
  const cleanUrl = normalizeUrl(url);
  return getAllServiceBaseUrls().some((baseUrl) => cleanUrl.startsWith(baseUrl));
}

function isOAuthTokenEndpoint(url: string): boolean {
  const cleanUrl = normalizeUrl(url);
  return cleanUrl === normalizeUrl(API_ROUTES.auth.oauthToken);
}

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (!isManagedApiUrl(req.url) || isOAuthTokenEndpoint(req.url)) {
    return next(req);
  }

  const authStore = inject(AuthStore);
  const token = authStore.token();
  if (token === null || token.trim().length === 0) {
    return next(req);
  }

  return next(
    req.clone({
      setHeaders: { Authorization: `Bearer ${token}` },
    }),
  );
};
