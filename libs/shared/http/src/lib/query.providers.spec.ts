import { HttpErrorResponse } from '@angular/common/http';
import { describe, expect, it, vi } from 'vitest';
import type { EssiNotifier } from './notifier.port';
import { createEssiQueryClient } from './query.providers';

function createMockNotifier(): EssiNotifier {
  return {
    success: vi.fn(),
    error: vi.fn(),
    warning: vi.fn(),
    info: vi.fn(),
  };
}

describe('createEssiQueryClient', () => {
  it('notifica automaticamente al fallar una query salvo silentError', async () => {
    const notifier = createMockNotifier();
    const client = createEssiQueryClient(notifier);

    await expect(
      client.fetchQuery({
        queryKey: ['fail-test'],
        retry: false,
        queryFn: () => Promise.reject(new HttpErrorResponse({ status: 403, error: null })),
      }),
    ).rejects.toBeDefined();

    expect(notifier.error).toHaveBeenCalledWith(
      'No cuentas con permisos para realizar esta accion.',
      undefined,
    );
  });

  it('omite el toast automatico cuando meta.silentError es true', async () => {
    const notifier = createMockNotifier();
    const client = createEssiQueryClient(notifier);

    await expect(
      client.fetchQuery({
        queryKey: ['silent-test'],
        retry: false,
        meta: { silentError: true },
        queryFn: () => Promise.reject(new Error('Silencioso')),
      }),
    ).rejects.toBeDefined();

    expect(notifier.error).not.toHaveBeenCalled();
  });
});
