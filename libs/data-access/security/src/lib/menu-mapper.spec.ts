import { describe, expect, it } from 'vitest';
import { mapMenuTree, parseMenuResponse, resolveModuleLucideIcon } from './menu-mapper';
import type { RawMenuNode } from './security.models';

describe('menu-mapper', () => {
  it('lanza error si codRpta es distinto de 0 o data es null/invalido', () => {
    expect(() => parseMenuResponse({ codRpta: '1', data: [] })).toThrowError();
    expect(() => parseMenuResponse({ codRpta: '0', data: null })).toThrowError();
    expect(() => parseMenuResponse(null)).toThrowError();
    expect(parseMenuResponse({ codRpta: '0', data: [] })).toEqual([]);
  });

  it('mapea modulos ordenados, normaliza rutas, detecta imagenes BD y resuelve iconos Lucide', () => {
    const raw: RawMenuNode[] = [
      {
        codOpcion: 'MOD_FARM',
        desOpcion: '  Farmacia ',
        nivOpcion: 1,
        nroOrden: 2,
        icoOpcion: 'pill-icon',
        desRuta: ' pharmacy // disp ',
        opcionesHijas: [
          { codOpcion: 'F1', desOpcion: 'Despacho', desRuta: 'pharmacy/dispatch', nroOrden: 1 },
        ],
      },
      {
        codOpcion: 'MOD_ADM',
        desOpcion: 'Admision y Citas',
        nivOpcion: 1,
        nroOrden: 1,
        icoOpcion: 'https://cdn.essalud.gob.pe/img/admision.webp',
        desRuta: 'admission',
        opcionesHijas: [],
      },
    ];

    const result = mapMenuTree(raw);
    expect(result.cards).toHaveLength(2);
    expect(result.cards[0]?.codOpcion).toBe('MOD_ADM');
    expect(result.cards[0]?.imageUrl).toBe('https://cdn.essalud.gob.pe/img/admision.webp');
    expect(result.cards[0]?.lucideIcon).toBe('lucideCalendarCheck');

    expect(result.cards[1]?.codOpcion).toBe('MOD_FARM');
    expect(result.cards[1]?.desOpcion).toBe('Farmacia');
    expect(result.cards[1]?.route).toBe('/pharmacy/disp');
    expect(result.cards[1]?.imageUrl).toBeNull();
    expect(result.cards[1]?.lucideIcon).toBe('lucidePill');
    expect(result.cards[1]?.optionCount).toBe(1);
    expect(result.sideNavByRoot['MOD_FARM']?.length).toBe(2);
  });

  it('asigna iconos Lucide apropiados para modulos clinicos conocidos y fallback', () => {
    expect(resolveModuleLucideIcon('Emergencia', '/emergency')).toBe('lucideSiren');
    expect(resolveModuleLucideIcon('Consulta Externa', '/outpatient')).toBe('lucideStethoscope');
    expect(resolveModuleLucideIcon('Modulo Desconocido', '/other')).toBe('lucideLayoutGrid');
  });
});
