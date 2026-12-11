import type { EssiCenter } from '@essi/auth';

export interface LoginCredentials {
  readonly username: string;
  readonly password: string;
}

export interface OAuthTokenResponse {
  readonly token?: string | null;
}

export interface ApiLoginUser {
  readonly codUsuario: string;
  readonly apePatUsuario?: string | null;
  readonly apeMatUsuario?: string | null;
  readonly nombreUsuario: string;
  readonly emailUsuario?: string | null;
  readonly tiempoSession?: number | null;
  readonly codCentro?: number | null;
  readonly codPerfil: string;
  readonly nomPerfil?: string | null;
  readonly avatarUsuario?: string | null;
  readonly maqIP?: string | null;
  readonly lstUsrCentro?: readonly EssiCenter[] | null;
}

export interface ApiLoginResponse {
  readonly codRpta?: string | null;
  readonly desRpta?: string | null;
  readonly data?: ApiLoginUser | null;
}

export interface RawMenuNode {
  readonly codOpcion: string;
  readonly desOpcion?: string | null;
  readonly nivOpcion?: number | null;
  readonly icoOpcion?: string | null;
  readonly desRuta?: string | null;
  readonly nroOrden?: number | string | null;
  readonly opcionesHijas?: readonly RawMenuNode[] | null;
}

export interface MenuOptionsApiResponse {
  readonly codRpta?: string | number | null;
  readonly data?: readonly RawMenuNode[] | null;
}

export interface SideNavOption {
  readonly codOpcion: string;
  readonly desOpcion: string;
  readonly route: string | null;
  readonly icon: string;
  readonly nroOrden: number;
  readonly opcionesHijas: readonly SideNavOption[];
}

export interface DashboardModuleCard {
  readonly codOpcion: string;
  readonly desOpcion: string;
  readonly route: string;
  readonly imageUrl: string | null;
  readonly lucideIcon: string;
  readonly nroOrden: number;
  readonly optionCount: number;
  readonly subOptions: readonly SideNavOption[];
}

export interface MenuTreeResult {
  readonly cards: readonly DashboardModuleCard[];
  readonly sideNavByRoot: Readonly<Record<string, readonly SideNavOption[]>>;
}
