import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SITE } from '../../core/config/site.config';

@Component({
  selector: 'app-fundador',
  templateUrl: './fundador.html',
  styleUrl: './fundador.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Fundador {
  protected readonly nombre = SITE.fundador;
  protected readonly foto = SITE.fundadorFoto;

  protected readonly competencias = [
    'Torno convencional',
    'Torno CNC',
    'Fresadora',
    'Interpretación de planos',
    'Fabricación y reparación',
  ];
}
