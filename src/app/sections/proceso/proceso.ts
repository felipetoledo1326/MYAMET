import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-proceso',
  templateUrl: './proceso.html',
  styleUrl: './proceso.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Proceso {
  protected readonly pasos = [
    {
      numero: '01',
      titulo: 'Envíe su requerimiento',
      texto: 'Plano, croquis, foto o la pieza de muestra, con cantidades y plazo.',
    },
    {
      numero: '02',
      titulo: 'Reciba su cotización',
      texto: 'Precio, material y plazo de entrega por escrito.',
    },
    {
      numero: '03',
      titulo: 'Fabricación',
      texto: 'Mecanizado y control de calidad en cada etapa.',
    },
    {
      numero: '04',
      titulo: 'Entrega',
      texto: 'Cumplimiento del plazo comprometido.',
    },
  ];
}
