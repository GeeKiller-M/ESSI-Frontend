import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { EssiCenter, EssiUserSession } from '@essi/auth';
import type { DashboardModuleCard } from '@essi/data-access/security';
import {
  HomeFacade,
  type HomeMobileTab,
  type HomeViewMode,
} from '@essi/feature-home-domain';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HomePage } from './home.page';

const SAMPLE_CARDS: readonly DashboardModuleCard[] = [
  {
    codOpcion: '1',
    desOpcion: 'Consulta Externa',
    route: '/outpatient-consultation',
    imageUrl: 'https://cdn.essalud.gob.pe/consulta.webp',
    lucideIcon: 'lucideStethoscope',
    nroOrden: 1,
    optionCount: 1,
    subOptions: [
      {
        codOpcion: '1-1',
        desOpcion: 'Atencion Ambulatoria',
        route: '/outpatient-consultation/care',
        icon: 'lucideFileText',
        nroOrden: 1,
        opcionesHijas: [],
      },
    ],
  },
  {
    codOpcion: '2',
    desOpcion: 'Farmacia',
    route: '/pharmacy',
    imageUrl: null,
    lucideIcon: 'lucidePill',
    nroOrden: 2,
    optionCount: 0,
    subOptions: [],
  },
];

function createMockHomeFacade() {
  const modules = signal<readonly DashboardModuleCard[]>(SAMPLE_CARDS);
  const inspectedModule = signal<DashboardModuleCard | null>(SAMPLE_CARDS[0] ?? null);
  const viewMode = signal<HomeViewMode>('cards');
  const mobileTab = signal<HomeMobileTab>('modules');
  const isLoading = signal(false);
  const isError = signal(false);

  return {
    session: signal<EssiUserSession | null>({
      codUsuario: 'MED01',
      nombreUsuario: 'Ana',
      apePatUsuario: 'Perez',
      apeMatUsuario: 'Quispe',
      fullName: 'Ana Perez Quispe',
      emailUsuario: 'ana@essalud.gob.pe',
      codPerfil: 'PRF01',
      nomPerfil: 'Medico',
      codCentro: 10,
      selectedCenterName: 'Hospital Almenara',
      avatarUsuario: '',
      maqIP: '127.0.0.1',
      tiempoSession: 30,
      centers: [{ codCentro: 10, nomCentro: 'Hospital Almenara', codRed: '01' }],
      permissions: [],
      isAuthenticated: true,
    }),
    selectedCenter: signal<EssiCenter | null>({
      codCentro: 10,
      nomCentro: 'Hospital Almenara',
      codRed: '01',
    }),
    availableCenters: signal<readonly EssiCenter[]>([
      { codCentro: 10, nomCentro: 'Hospital Almenara', codRed: '01' },
    ]),
    canSwitchCenter: signal(false),
    searchQuery: signal(''),
    viewMode,
    mobileTab,
    isLoading,
    isError,
    errorMessage: signal('Error de red'),
    isLoggingOut: signal(false),
    modules,
    filteredModules: modules,
    inspectedModule,
    totalSubOptions: signal(1),
    updateSearchQuery: vi.fn(),
    setViewMode: vi.fn((mode: HomeViewMode) => viewMode.set(mode)),
    setMobileTab: vi.fn((tab: HomeMobileTab) => mobileTab.set(tab)),
    inspectModule: vi.fn((card: DashboardModuleCard) => inspectedModule.set(card)),
    openModule: vi.fn(),
    openSubOption: vi.fn(),
    retryMenu: vi.fn(),
    switchCenter: vi.fn(),
    logout: vi.fn().mockResolvedValue(undefined),
  };
}

describe('HomePage', () => {
  let mockFacade: ReturnType<typeof createMockHomeFacade>;

  beforeEach(async () => {
    TestBed.resetTestingModule();
    mockFacade = createMockHomeFacade();

    await TestBed.configureTestingModule({
      imports: [HomePage],
    })
      .overrideComponent(HomePage, {
        add: { providers: [{ provide: HomeFacade, useValue: mockFacade }] },
      })
      .compileComponents();
  });

  it('renderiza App Shell single-viewport con modulos, detalle y segmented control', () => {
    const fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    expect(host.textContent).toContain('Modulos Generales');
    expect(host.textContent).toContain('Consulta Externa');
    expect(host.textContent).toContain('Atencion Ambulatoria');

    const listToggle = host.querySelector('[data-testid="view-mode-list"]') as HTMLButtonElement;
    listToggle.click();
    expect(mockFacade.setViewMode).toHaveBeenCalledWith('list');
  });

  it('muestra estado de error con reintento y estado vacio cuando no hay resultados', () => {
    mockFacade.isError.set(true);
    const fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const retryBtn = host.querySelector('[data-testid="retry-menu"]') as HTMLButtonElement;
    retryBtn.click();
    expect(mockFacade.retryMenu).toHaveBeenCalled();

    mockFacade.isError.set(false);
    mockFacade.modules.set([]);
    fixture.detectChanges();
    expect(host.textContent).toContain('Sin modulos disponibles');
  });

  it('permite cerrar sesion desde la barra superior', () => {
    const fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const logoutBtn = host.querySelector('[data-testid="logout-btn"]') as HTMLButtonElement;
    logoutBtn.click();
    expect(mockFacade.logout).toHaveBeenCalled();
  });
});
