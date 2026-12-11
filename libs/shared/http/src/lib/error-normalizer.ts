import { HttpErrorResponse } from '@angular/common/http';

export interface EssiApiError {
  readonly status: number;
  readonly code: string;
  readonly message: string;
  readonly details: readonly string[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readNonEmptyString(value: unknown): string | null {
  if (typeof value !== 'string') {
    return null;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function extractDetails(payload: Record<string, unknown>): readonly string[] {
  const rawErrors = payload['errors'];
  if (!Array.isArray(rawErrors)) {
    return [];
  }
  return rawErrors
    .map((item) => readNonEmptyString(item))
    .filter((item): item is string => item !== null);
}

function extractMessageFromRecord(payload: Record<string, unknown>): string | null {
  const direct =
    readNonEmptyString(payload['message']) ??
    readNonEmptyString(payload['mensaje']) ??
    readNonEmptyString(payload['detail']) ??
    readNonEmptyString(payload['title']);
  if (direct !== null) {
    return direct;
  }
  const nestedError = payload['error'];
  if (isRecord(nestedError)) {
    return extractMessageFromRecord(nestedError);
  }
  return null;
}

function defaultMessageForStatus(status: number): string {
  switch (status) {
    case 0:
      return 'No se pudo conectar con el servidor. Verifica tu red.';
    case 400:
    case 422:
      return 'Los datos enviados no son validos.';
    case 401:
      return 'Tu sesion ha expirado. Inicia sesion nuevamente.';
    case 403:
      return 'No cuentas con permisos para realizar esta accion.';
    case 404:
      return 'El recurso solicitado no fue encontrado.';
    default:
      return status >= 500
        ? 'Ocurrio un error interno en el servidor.'
        : 'Ocurrio un error inesperado al procesar la solicitud.';
  }
}

export function normalizeHttpError(error: unknown): EssiApiError {
  if (error instanceof HttpErrorResponse) {
    const payload: unknown = error.error;
    const stringPayload = readNonEmptyString(payload);
    if (isRecord(payload)) {
      const code = readNonEmptyString(payload['code']) ?? `HTTP_${String(error.status)}`;
      const message = extractMessageFromRecord(payload) ?? defaultMessageForStatus(error.status);
      return { status: error.status, code, message, details: extractDetails(payload) };
    }
    return {
      status: error.status,
      code: `HTTP_${String(error.status)}`,
      message: stringPayload ?? defaultMessageForStatus(error.status),
      details: [],
    };
  }
  if (error instanceof Error) {
    const message = readNonEmptyString(error.message) ?? 'Error inesperado en la aplicacion.';
    return { status: -1, code: 'APP_ERROR', message, details: [] };
  }
  const fallback = readNonEmptyString(error) ?? 'Error desconocido.';
  return { status: -1, code: 'UNKNOWN_ERROR', message: fallback, details: [] };
}
