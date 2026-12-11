import { InjectionToken } from '@angular/core';

export interface EssiStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export const ESSI_STORAGE = new InjectionToken<EssiStorage>('ESSI_STORAGE');

export function createMemoryStorage(): EssiStorage {
  const store = new Map<string, string>();
  return {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
    removeItem: (key) => {
      store.delete(key);
    },
  };
}
