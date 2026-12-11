import { type HttpInterceptorFn, provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import type { EnvironmentProviders } from '@angular/core';

export function provideEssiHttp(
  interceptors: readonly HttpInterceptorFn[] = [],
): EnvironmentProviders {
  return provideHttpClient(withFetch(), withInterceptors([...interceptors]));
}
