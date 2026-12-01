import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-nosotros',
  templateUrl: './nosotros.html',
  styleUrl: './nosotros.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Nosotros {
  protected readonly valores = [
    { titulo: 'Calidad', texto: 'Trabajos que cumplen el estándar.' },
    { titulo: 'Precisión', texto: 'Cada medida, controlada.' },
    { titulo: 'Responsabilidad', texto: 'Compromiso con cada encargo.' },
    { titulo: 'Cumplimiento', texto: 'Relaciones de confianza a largo plazo.' },
  ];
}
