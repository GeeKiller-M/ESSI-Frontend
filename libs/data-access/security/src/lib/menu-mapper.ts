import type {
  DashboardModuleCard,
  MenuOptionsApiResponse,
  MenuTreeResult,
  RawMenuNode,
  SideNavOption,
} from './security.models';

const ICON_RULES: ReadonlyArray<readonly [readonly string[], string]> = [
  [['admision', 'admission', 'cita'], 'lucideCalendarCheck'],
  [['consulta', 'outpatient', 'ambulatori'], 'lucideStethoscope'],
  [['emergencia', 'emergency', 'urgencia'], 'lucideSiren'],
  [['farmacia', 'pharmacy', 'medicament'], 'lucidePill'],
  [['hospitaliz', 'internamiento'], 'lucideBedDouble'],
  [['ayuda', 'diagnostic', 'laboratorio', 'imagen'], 'lucideMicroscope'],
  [['seguridad', 'security', 'perfil', 'usuario'], 'lucideShieldCheck'],
  [['sistema', 'system', 'config'], 'lucideSettings'],
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function normalizeLabel(label: string | null | undefined): string {
  return (label ?? '').trim();
}

function normalizeRoute(route: string | null | undefined): string | null {
  const compact = (route ?? '').trim().replace(/\s+/g, '').replace(/\/{2,}/g, '/');
  if (compact.length === 0) {
    return null;
  }
  return compact.startsWith('/') ? compact : `/${compact}`;
}

function toOrderNumber(order: number | string | null | undefined): number {
  const num = Number(order ?? 0);
  return Number.isFinite(num) ? num : 0;
}

export function isHttpImageUrl(raw: string | null | undefined): raw is string {
  if (typeof raw !== 'string') {
    return false;
  }
  const trimmed = raw.trim();
  return /^https?:\/\/.+/i.test(trimmed);
}

export function resolveModuleLucideIcon(label: string, route: string): string {
  const haystack = `${label} ${route}`.toLowerCase();
  const matched = ICON_RULES.find(([keywords]) =>
    keywords.some((keyword) => haystack.includes(keyword)),
  );
  return matched?.[1] ?? 'lucideLayoutGrid';
}

export function parseMenuResponse(response: unknown): readonly RawMenuNode[] {
  if (!isRecord(response)) {
    throw new Error('Respuesta invalida al cargar el menu.');
  }
  const typed = response as MenuOptionsApiResponse;
  if (String(typed.codRpta ?? '') !== '0') {
    throw new Error('Respuesta funcional de error al cargar el menu.');
  }
  if (!Array.isArray(typed.data)) {
    throw new Error('La lista de opciones del menu es invalida.');
  }
  return typed.data;
}

function buildSideNavOptions(nodes: readonly RawMenuNode[]): readonly SideNavOption[] {
  return [...nodes]
    .sort((a, b) => toOrderNumber(a.nroOrden) - toOrderNumber(b.nroOrden))
    .map((node): SideNavOption | null => {
      const children = buildSideNavOptions(node.opcionesHijas ?? []);
      const route = normalizeRoute(node.desRuta);
      if (route === null && children.length === 0) {
        return null;
      }
      const label = normalizeLabel(node.desOpcion);
      return {
        codOpcion: node.codOpcion,
        desOpcion: label,
        route,
        icon: children.length > 0 ? 'lucideFolder' : 'lucideFileText',
        nroOrden: toOrderNumber(node.nroOrden),
        opcionesHijas: children,
      };
    })
    .filter((item): item is SideNavOption => item !== null);
}

function countLeafOptions(options: readonly SideNavOption[]): number {
  return options.reduce((acc, option) => {
    if (option.opcionesHijas.length === 0) {
      return acc + 1;
    }
    return acc + countLeafOptions(option.opcionesHijas);
  }, 0);
}

export function mapMenuTree(rawNodes: readonly RawMenuNode[]): MenuTreeResult {
  const roots = rawNodes
    .filter((node) => (node.nivOpcion ?? 1) === 1)
    .sort((a, b) => toOrderNumber(a.nroOrden) - toOrderNumber(b.nroOrden));

  const sideNavByRoot: Record<string, readonly SideNavOption[]> = {};
  const cards: DashboardModuleCard[] = roots.map((root) => {
    const label = normalizeLabel(root.desOpcion);
    const route = normalizeRoute(root.desRuta) ?? `/${root.codOpcion}`;
    const children = buildSideNavOptions(root.opcionesHijas ?? []);
    const homeEntry: SideNavOption = {
      codOpcion: `${root.codOpcion}-home`,
      desOpcion: 'Inicio',
      route: '/home',
      icon: 'lucideHome',
      nroOrden: 0,
      opcionesHijas: [],
    };
    sideNavByRoot[root.codOpcion] = [homeEntry, ...children];

    return {
      codOpcion: root.codOpcion,
      desOpcion: label,
      route,
      imageUrl: isHttpImageUrl(root.icoOpcion) ? root.icoOpcion.trim() : null,
      lucideIcon: resolveModuleLucideIcon(label, route),
      nroOrden: toOrderNumber(root.nroOrden),
      optionCount: countLeafOptions(children),
      subOptions: children,
    };
  });

  return { cards, sideNavByRoot };
}
