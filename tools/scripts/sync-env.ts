import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const REQUIRED_KEYS = [
  'ESSI_APP_NAME',
  'ESSI_ENV_MODE',
  'ESSI_PROXY_TARGET',
  'ESSI_API_MAESTRAS',
  'ESSI_API_ADMISION',
  'ESSI_API_CONSULTA_EXTERNA',
  'ESSI_API_HOSPITALIZACION',
  'ESSI_API_FARMACIA',
  'ESSI_API_AYUDA_DX',
  'ESSI_API_EMERGENCIA',
  'ESSI_API_INTEGRACION',
  'ESSI_API_STORAGE',
  'ESSI_TOKEN_EXP_MIN',
  'ESSI_TOKEN_RENEW_BUFFER_MIN',
] as const;

type EnvKey = (typeof REQUIRED_KEYS)[number];
type EnvRecord = Record<EnvKey, string>;

function stripQuotes(raw: string): string {
  const trimmed = raw.trim();
  const isDoubleQuoted = trimmed.startsWith('"') && trimmed.endsWith('"');
  const isSingleQuoted = trimmed.startsWith("'") && trimmed.endsWith("'");
  if (isDoubleQuoted || isSingleQuoted) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function parseDotEnv(content: string): Map<string, string> {
  const cleanContent = content.replace(/^\uFEFF/, '');
  const map = new Map<string, string>();
  for (const rawLine of cleanContent.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line.length === 0 || line.startsWith('#')) {
      continue;
    }
    const eqIndex = line.indexOf('=');
    if (eqIndex <= 0) {
      continue;
    }
    const key = line.slice(0, eqIndex).trim();
    const value = stripQuotes(line.slice(eqIndex + 1));
    map.set(key, value);
  }
  return map;
}

function validateEnvMap(parsed: Map<string, string>): EnvRecord {
  const missing: string[] = [];
  const result: Partial<EnvRecord> = {};
  for (const key of REQUIRED_KEYS) {
    const value = parsed.get(key)?.trim() ?? '';
    if (value.length === 0) {
      missing.push(key);
    } else {
      result[key] = value;
    }
  }
  if (missing.length > 0) {
    failWithMissing(missing);
  }
  validatePositiveNumber(result.ESSI_TOKEN_EXP_MIN ?? '', 'ESSI_TOKEN_EXP_MIN');
  validatePositiveNumber(result.ESSI_TOKEN_RENEW_BUFFER_MIN ?? '', 'ESSI_TOKEN_RENEW_BUFFER_MIN');
  return result as EnvRecord;
}

function validatePositiveNumber(raw: string, key: string): number {
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    console.error(`[sync-env] Error: ${key} debe ser un numero positivo. Recibido: "${raw}"`);
    process.exit(1);
  }
  return parsed;
}

function failWithMissing(missing: readonly string[]): never {
  console.error('[sync-env] ERROR FATAL: Faltan variables obligatorias en .env:');
  for (const key of missing) {
    console.error(`  - ${key}`);
  }
  console.error('[sync-env] Copia .env.example a .env y completa todos los valores.');
  process.exit(1);
}

function buildGeneratedEnvTs(env: EnvRecord): string {
  const expMin = Number(env.ESSI_TOKEN_EXP_MIN);
  const renewMin = Number(env.ESSI_TOKEN_RENEW_BUFFER_MIN);
  return [
    '/* eslint-disable */',
    '// Archivo autogenerado por tools/scripts/sync-env.ts. NO editar ni commitear.',
    "import type { EssiEnv } from './env.model';",
    '',
    'export const GENERATED_ENV: EssiEnv = {',
    `  appName: ${JSON.stringify(env.ESSI_APP_NAME)},`,
    `  envMode: ${JSON.stringify(env.ESSI_ENV_MODE)},`,
    `  tokenAuthExpirationMin: ${String(expMin)},`,
    `  tokenRenewBufferMin: ${String(renewMin)},`,
    '  micros: {',
    `    maestras: ${JSON.stringify(env.ESSI_API_MAESTRAS)},`,
    `    admision: ${JSON.stringify(env.ESSI_API_ADMISION)},`,
    `    consultaExterna: ${JSON.stringify(env.ESSI_API_CONSULTA_EXTERNA)},`,
    `    hospitalizacion: ${JSON.stringify(env.ESSI_API_HOSPITALIZACION)},`,
    `    farmacia: ${JSON.stringify(env.ESSI_API_FARMACIA)},`,
    `    ayudaDx: ${JSON.stringify(env.ESSI_API_AYUDA_DX)},`,
    `    emergencia: ${JSON.stringify(env.ESSI_API_EMERGENCIA)},`,
    `    integracion: ${JSON.stringify(env.ESSI_API_INTEGRACION)},`,
    `    storage: ${JSON.stringify(env.ESSI_API_STORAGE)},`,
    '  },',
    '} as const;',
    '',
  ].join('\n');
}

function buildProxyConfig(env: EnvRecord): string {
  const relativeRoutes = [
    env.ESSI_API_MAESTRAS,
    env.ESSI_API_ADMISION,
    env.ESSI_API_CONSULTA_EXTERNA,
    env.ESSI_API_HOSPITALIZACION,
    env.ESSI_API_FARMACIA,
    env.ESSI_API_AYUDA_DX,
    env.ESSI_API_EMERGENCIA,
    env.ESSI_API_INTEGRACION,
  ].filter((route) => route.startsWith('/'));

  const proxyMap: Record<string, { target: string; secure: boolean; changeOrigin: boolean }> = {};
  for (const route of relativeRoutes) {
    proxyMap[route] = {
      target: env.ESSI_PROXY_TARGET,
      secure: false,
      changeOrigin: true,
    };
  }
  return `${JSON.stringify(proxyMap, null, 2)}\n`;
}

function main(): void {
  const rootDir = resolve(import.meta.dir, '..', '..');
  const dotEnvPath = resolve(rootDir, '.env');
  if (!existsSync(dotEnvPath)) {
    console.error('[sync-env] ERROR FATAL: No existe el archivo .env en la raiz del repositorio.');
    console.error('[sync-env] Copia .env.example como .env y configura tus variables locales.');
    process.exit(1);
  }
  const parsed = parseDotEnv(readFileSync(dotEnvPath, 'utf8'));
  const validated = validateEnvMap(parsed);

  const generatedPath = resolve(rootDir, 'libs/shared/env/src/lib/env.generated.ts');
  mkdirSync(dirname(generatedPath), { recursive: true });
  writeFileSync(generatedPath, buildGeneratedEnvTs(validated), 'utf8');

  const proxyPath = resolve(rootDir, 'proxy.conf.local.json');
  writeFileSync(proxyPath, buildProxyConfig(validated), 'utf8');
  console.log(`[sync-env] Entorno "${validated.ESSI_ENV_MODE}" sincronizado correctamente.`);
}

main();
