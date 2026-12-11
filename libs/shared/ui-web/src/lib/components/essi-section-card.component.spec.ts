import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { EssiSectionCard } from './essi-section-card.component';

@Component({
  imports: [EssiSectionCard],
  template: `
    <essi-section-card title="Paciente" subtitle="Datos generales" badge="Activo">
      <p>Contenido clinico</p>
    </essi-section-card>
  `,
})
class TestHostComponent {}

describe('EssiSectionCard', () => {
  it('renderiza titulo, subtitulo, badge y contenido proyectado', () => {
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('Paciente');
    expect(element.textContent).toContain('Datos generales');
    expect(element.textContent).toContain('Activo');
    expect(element.textContent).toContain('Contenido clinico');
  });
});
