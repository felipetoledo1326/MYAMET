import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Cotizacion } from './sections/cotizacion/cotizacion';
import { Footer } from './sections/footer/footer';
import { Fundador } from './sections/fundador/fundador';
import { Header } from './sections/header/header';
import { Hero } from './sections/hero/hero';
import { Nosotros } from './sections/nosotros/nosotros';
import { Proceso } from './sections/proceso/proceso';
import { Servicios } from './sections/servicios/servicios';
import { Trabajos } from './sections/trabajos/trabajos';
import { WhatsappFloat } from './shared/whatsapp-float/whatsapp-float';

@Component({
  selector: 'app-root',
  imports: [
    Header,
    Hero,
    Nosotros,
    Servicios,
    Fundador,
    Proceso,
    Trabajos,
    Cotizacion,
    Footer,
    WhatsappFloat,
  ],
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {}
