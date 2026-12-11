import { type EnvironmentProviders, inject } from '@angular/core';
import {
  type DefaultOptions,
  MutationCache,
  QueryCache,
  QueryClient,
  type QueryKey,
  mutationOptions,
  provideTanStackQuery,
  queryOptions,
} from '@tanstack/angular-query';
import { normalizeHttpError } from './error-normalizer';
import { ESSI_NOTIFIER, type EssiNotifier } from './notifier.port';

export const QUERY_STALE_TIMES = {
  maestras: 30 * 60_000,
  catalogs: 10 * 60_000,
  clinical: 0,
  realtime: 0,
} as const;

export interface EssiQueryMeta extends Record<string, unknown> {
  readonly silentError?: boolean;
}

function shouldSilenceError(meta: Record<string, unknown> | undefined): boolean {
  return meta?.['silentError'] === true;
}

function notifyError(notifier: EssiNotifier | null, error: unknown, meta?: Record<string, unknown>): void {
  if (notifier === null || shouldSilenceError(meta)) {
    return;
  }
  const normalized = normalizeHttpError(error);
  const firstDetail = normalized.details[0];
  notifier.error(normalized.message, firstDetail);
}

export function createEssiQueryClient(notifier: EssiNotifier | null): QueryClient {
  const defaultOptions: DefaultOptions = {
    queries: {
      staleTime: QUERY_STALE_TIMES.clinical,
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  };

  return new QueryClient({
    defaultOptions,
    queryCache: new QueryCache({
      onError: (error, query) => {
        notifyError(notifier, error, query.meta);
      },
    }),
    mutationCache: new MutationCache({
      onError: (error, _variables, _context, mutation) => {
        notifyError(notifier, error, mutation.meta);
      },
    }),
  });
}

export function provideEssiQuery(): EnvironmentProviders {
  return provideTanStackQuery(() => {
    const notifier = inject(ESSI_NOTIFIER, { optional: true });
    return createEssiQueryClient(notifier);
  });
}

export function createEssiQueryOptions<TData, TQueryKey extends QueryKey = QueryKey>(
  options: Parameters<typeof queryOptions<TData, Error, TData, TQueryKey>>[0],
) {
  return queryOptions(options);
}

export function createEssiMutationOptions<TData, TVariables = void, TContext = unknown>(
  options: Parameters<typeof mutationOptions<TData, Error, TVariables, TContext>>[0],
) {
  return mutationOptions(options);
}
