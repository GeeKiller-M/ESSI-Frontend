import { InjectionToken } from '@angular/core';

export interface EssiNotifier {
  success(message: string, description?: string): void;
  error(message: string, description?: string): void;
  warning(message: string, description?: string): void;
  info(message: string, description?: string): void;
}

export const ESSI_NOTIFIER = new InjectionToken<EssiNotifier>('ESSI_NOTIFIER');
