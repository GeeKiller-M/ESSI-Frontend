export type EssiMicroserviceKey =
  | 'maestras'
  | 'admision'
  | 'consultaExterna'
  | 'hospitalizacion'
  | 'farmacia'
  | 'ayudaDx'
  | 'emergencia'
  | 'integracion'
  | 'storage';

export interface EssiOAuthConfig {
  readonly clientUser: string;
  readonly clientSecret: string;
}

export interface EssiEnv {
  readonly appName: string;
  readonly envMode: string;
  readonly tokenAuthExpirationMin: number;
  readonly tokenRenewBufferMin: number;
  readonly oauth: EssiOAuthConfig;
  readonly micros: Readonly<Record<EssiMicroserviceKey, string>>;
}
