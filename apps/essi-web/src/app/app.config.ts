import { type ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { authInterceptor, createMemoryStorage, ESSI_STORAGE, type EssiStorage } from '@essi/auth';
import { ESSI_NOTIFIER, type EssiNotifier, provideEssiHttp, provideEssiQuery } from '@essi/http';
import { provideSpartanHlm } from '@essi/shared-ui';
import { toast } from 'ngx-sonner';
import { APP_ROUTES } from './app.routes';

function createWebStorage(): EssiStorage {
  if (typeof window === 'undefined') {
    return createMemoryStorage();
  }
  return {
    getItem: (key) => window.localStorage.getItem(key),
    setItem: (key, value) => {
      window.localStorage.setItem(key, value);
    },
    removeItem: (key) => {
      window.localStorage.removeItem(key);
    },
  };
}

function createWebNotifier(): EssiNotifier {
  return {
    success: (message, description) => {
      toast.success(message, description !== undefined ? { description } : undefined);
    },
    error: (message, description) => {
      toast.error(message, description !== undefined ? { description } : undefined);
    },
    warning: (message, description) => {
      toast.warning(message, description !== undefined ? { description } : undefined);
    },
    info: (message, description) => {
      toast.info(message, description !== undefined ? { description } : undefined);
    },
  };
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(APP_ROUTES, withComponentInputBinding()),
    provideSpartanHlm(),
    provideEssiHttp([authInterceptor]),
    provideEssiQuery(),
    { provide: ESSI_STORAGE, useFactory: createWebStorage },
    { provide: ESSI_NOTIFIER, useFactory: createWebNotifier },
  ],
};
