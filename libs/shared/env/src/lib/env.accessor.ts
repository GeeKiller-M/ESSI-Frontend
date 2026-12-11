import { GENERATED_ENV } from './env.generated';
import type { EssiEnv, EssiMicroserviceKey } from './env.model';

export const ESSI_ENV: EssiEnv = GENERATED_ENV;

export function normalizeBaseUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (trimmed.length === 0) {
    throw new Error('[ESSI_ENV] URL de microservicio vacia. Ejecuta `bun run env:sync`.');
  }
  return trimmed.replace(/\/+$/, '');
}

export function getServiceBaseUrl(
  service: EssiMicroserviceKey,
  env: EssiEnv = ESSI_ENV,
): string {
  return normalizeBaseUrl(env.micros[service]);
}

export function getAllServiceBaseUrls(env: EssiEnv = ESSI_ENV): readonly string[] {
  return Object.values(env.micros).map((url) => normalizeBaseUrl(url));
}
