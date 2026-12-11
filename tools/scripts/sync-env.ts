import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const REQUIRED_KEYS = [
  'ESSI_APP_NAME',
  'ESSI_ENV_MODE',
  'ESSI_PROXY_TARGET',
  'ESSI_OAUTH_CLIENT_USER',
  'ESSI_OAUTH_CLIENT_SECRET',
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

const PROXY_SERVICE_BINDINGS = [
  { routeKey: 'ESSI_API_MAESTRAS', targetOverrideKey: 'ESSI_PROXY_TARGET_MAESTRAS' },
  { routeKey: 'ESSI_API_ADMISION', targetOverrideKey: 'ESSI_PROXY_TARGET_ADMISION' },
  {
    routeKey: 'ESSI_API_CONSULTA_EXTERNA',
    targetOverrideKey: 'ESSI_PROXY_TARGET_CONSULTA_EXTERNA',
  },
  {
    routeKey: 'ESSI_API_HOSPITALIZACION',
    targetOverrideKey: 'ESSI_PROXY_TARGET_HOSPITALIZACION',
  },
  { routeKey: 'ESSI_API_FARMACIA', targetOverrideKey: 'ESSI_PROXY_TARGET_FARMACIA' },
  { routeKey: 'ESSI_API_AYUDA_DX', targetOverrideKey: 'ESSI_PROXY_TARGET_AYUDA_DX' },
  { routeKey: 'ESSI_API_EMERGENCIA', targetOverrideKey: 'ESSI_PROXY_TARGET_EMERGENCIA' },
  { routeKey: 'ESSI_API_INTEGRACION', targetOverrideKey: 'ESSI_PROXY_TARGET_INTEGRACION' },
  { routeKey: 'ESSI_API_STORAGE', targetOverrideKey: 'ESSI_PROXY_TARGET_STORAGE' },
] as const;

const VALID_LOG_LEVELS = ['debug', 'info', 'warn', 'error', 'silent'] as const;

type EnvKey = (typeof REQUIRED_KEYS)[number];
type EnvRecord = Record<EnvKey, string>;
type ProxyLogLevel = (typeof VALID_LOG_LEVELS)[number];

interface ProxyEntrySpec {
  readonly route: string;
  readonly target: string;
}

interface ProxyOptions {
  readonly logLevel: ProxyLogLevel;
  readonly secure: boolean;
  readonly entries: readonly ProxyEntrySpec[];
}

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

function parseProxyLogLevel(parsed: Map<string, string>): ProxyLogLevel {
  const raw = (parsed.get('ESSI_PROXY_LOG_LEVEL') ?? 'debug').trim().toLowerCase();
  const matched = VALID_LOG_LEVELS.find((level) => level === raw);
  if (matched === undefined) {
    console.error(
      `[sync-env] Error: ESSI_PROXY_LOG_LEVEL invalido ("${raw}"). Usa: ${VALID_LOG_LEVELS.join(', ')}.`,
    );
    process.exit(1);
  }
  return matched;
}

function parseProxySecure(parsed: Map<string, string>): boolean {
  const raw = (parsed.get('ESSI_PROXY_SECURE') ?? 'false').trim().toLowerCase();
  if (raw !== 'true' && raw !== 'false') {
    console.error(`[sync-env] Error: ESSI_PROXY_SECURE debe ser "true" o "false". Recibido: "${raw}".`);
    process.exit(1);
  }
  return raw === 'true';
}

function resolveProxyOptions(parsed: Map<string, string>, env: EnvRecord): ProxyOptions {
  const entries: ProxyEntrySpec[] = [];
  for (const binding of PROXY_SERVICE_BINDINGS) {
    const route = env[binding.routeKey];
    if (!route.startsWith('/')) {
      continue;
    }
    const override = (parsed.get(binding.targetOverrideKey) ?? '').trim();
    const target = override.length > 0 ? override : env.ESSI_PROXY_TARGET;
    entries.push({ route, target });
  }
  return {
    logLevel: parseProxyLogLevel(parsed),
    secure: parseProxySecure(parsed),
    entries,
  };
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
    '  oauth: {',
    `    clientUser: ${JSON.stringify(env.ESSI_OAUTH_CLIENT_USER)},`,
    `    clientSecret: ${JSON.stringify(env.ESSI_OAUTH_CLIENT_SECRET)},`,
    '  },',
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

function buildProxyConfigCjs(options: ProxyOptions): string {
  const entriesLiteral = options.entries
    .map(
      ({ route, target }) =>
        `  ${JSON.stringify(route)}: buildProxyEntry(${JSON.stringify(target)}),`,
    )
    .join('\n');

  return [
    '/* eslint-disable */',
    '// Archivo autogenerado por tools/scripts/sync-env.ts desde .env. NO editar ni commitear.',
    `const LOG_LEVEL = ${JSON.stringify(options.logLevel)};`,
    `const PROXY_SECURE = ${String(options.secure)};`,
    '',
    'function attachProxyLogs(proxy, target) {',
    "  if (LOG_LEVEL === 'silent') return;",
    "  proxy.on('proxyReq', (_proxyReq, req) => {",
    '    req.__essiStartMs = Date.now();',
    "    if (LOG_LEVEL === 'debug') {",
    '      console.log(`[ESSI-PROXY] -> ${req.method} ${req.url} => ${target}`);',
    '    }',
    '  });',
    "  proxy.on('proxyRes', (proxyRes, req) => {",
    '    const status = proxyRes.statusCode || 0;',
    '    const elapsedMs = Date.now() - (req.__essiStartMs || Date.now());',
    "    const shouldLog = LOG_LEVEL === 'debug' || LOG_LEVEL === 'info' || (LOG_LEVEL === 'warn' && status >= 400) || (LOG_LEVEL === 'error' && status >= 500);",
    '    if (shouldLog) {',
    '      console.log(`[ESSI-PROXY] <- ${status} ${req.method} ${req.url} (${elapsedMs}ms)`);',
    '    }',
    '  });',
    "  proxy.on('error', (err, req) => {",
    '    console.error(`[ESSI-PROXY] ERROR ${req.method} ${req.url} => ${err.message}`);',
    '  });',
    '}',
    '',
    'function buildProxyEntry(target) {',
    '  return {',
    '    target,',
    '    secure: PROXY_SECURE,',
    '    changeOrigin: true,',
    '    logLevel: LOG_LEVEL,',
    '    configure: (proxy) => attachProxyLogs(proxy, target),',
    '  };',
    '}',
    '',
    'module.exports = {',
    entriesLiteral,
    '};',
    '',
  ].join('\n');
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
  const proxyOptions = resolveProxyOptions(parsed, validated);

  const generatedPath = resolve(rootDir, 'libs/shared/env/src/lib/env.generated.ts');
  mkdirSync(dirname(generatedPath), { recursive: true });
  writeFileSync(generatedPath, buildGeneratedEnvTs(validated), 'utf8');

  const legacyProxyJsonPath = resolve(rootDir, 'proxy.conf.local.json');
  if (existsSync(legacyProxyJsonPath)) {
    unlinkSync(legacyProxyJsonPath);
  }

  const proxyPath = resolve(rootDir, 'proxy.conf.local.cjs');
  writeFileSync(proxyPath, buildProxyConfigCjs(proxyOptions), 'utf8');
  console.log(
    `[sync-env] Entorno "${validated.ESSI_ENV_MODE}" y proxy (${proxyOptions.logLevel}) sincronizados correctamente.`,
  );
}

main();
