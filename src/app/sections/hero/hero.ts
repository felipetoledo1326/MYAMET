import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MENSAJE_CONSULTA, whatsappUrl } from '../../core/config/site.config';
import { Icon } from '../../shared/icon/icon';

@Component({
  selector: 'app-hero',
  imports: [Icon],
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Hero {
  protected readonly waDirecto = whatsappUrl(MENSAJE_CONSULTA);

  protected readonly datos = [
    { valor: '~15 años', texto: 'de experiencia en el rubro industrial' },
    { valor: 'Convencional y CNC', texto: 'mecanizado en torno y fresadora' },
    { valor: 'Lectura de planos', texto: 'fabricación fiel a sus especificaciones' },
    { valor: 'Respuesta en [24 h]', texto: 'cotización por WhatsApp' },
  ];
}
