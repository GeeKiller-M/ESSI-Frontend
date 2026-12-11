import { TestBed } from '@angular/core/testing';
import type { DashboardModuleCard } from '@essi/data-access/security';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ModuleCardComponent } from './components/module-card.component';

const CARD_WITH_IMAGE: DashboardModuleCard = {
  codOpcion: '1',
  desOpcion: 'Consulta Externa',
  route: '/outpatient-consultation',
  imageUrl: 'https://cdn.essalud.gob.pe/consulta.webp',
  lucideIcon: 'lucideStethoscope',
  nroOrden: 1,
  optionCount: 4,
  subOptions: [],
};

const CARD_WITHOUT_IMAGE: DashboardModuleCard = {
  codOpcion: '2',
  desOpcion: 'Farmacia',
  route: '/pharmacy',
  imageUrl: null,
  lucideIcon: 'lucidePill',
  nroOrden: 2,
  optionCount: 2,
  subOptions: [],
};

describe('ModuleCardComponent', () => {
  beforeEach(async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [ModuleCardComponent],
    }).compileComponents();
  });

  it('muestra la imagen remota de base de datos y recurre a icono Lucide ante error', () => {
    const fixture = TestBed.createComponent(ModuleCardComponent);
    fixture.componentRef.setInput('card', CARD_WITH_IMAGE);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const img = host.querySelector('img') as HTMLImageElement | null;
    expect(img).not.toBeNull();
    expect(img?.getAttribute('src')).toBe('https://cdn.essalud.gob.pe/consulta.webp');
    expect(host.textContent).toContain('Consulta Externa');
    expect(host.textContent).toContain('4 opciones');

    img?.dispatchEvent(new Event('error'));
    fixture.detectChanges();

    expect(host.querySelector('img')).toBeNull();
    expect(host.querySelector('ng-icon')).not.toBeNull();
  });

  it('renderiza icono Lucide directo cuando imageUrl es null y soporta modo lista', () => {
    const fixture = TestBed.createComponent(ModuleCardComponent);
    fixture.componentRef.setInput('card', CARD_WITHOUT_IMAGE);
    fixture.componentRef.setInput('viewMode', 'list');
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('img')).toBeNull();
    expect(host.querySelector('ng-icon')).not.toBeNull();

    const inspectSpy = vi.fn();
    fixture.componentInstance.inspected.subscribe(inspectSpy);
    const button = host.querySelector('[data-testid="module-select-2"]') as HTMLButtonElement;
    button.click();
    expect(inspectSpy).toHaveBeenCalledWith(CARD_WITHOUT_IMAGE);
  });
});
