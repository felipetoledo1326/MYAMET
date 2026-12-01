import { ChangeDetectionStrategy, Component, DestroyRef, afterNextRender, inject, signal } from '@angular/core';
import { MENSAJE_CONSULTA, whatsappUrl } from '../../core/config/site.config';
import { Icon } from '../icon/icon';

/** Botón flotante de WhatsApp. Se oculta mientras la sección de cotización está en pantalla. */
@Component({
  selector: 'app-whatsapp-float',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './whatsapp-float.scss',
  template: `
    <a
      class="wa"
      [class.wa--oculto]="oculto()"
      [href]="url"
      target="_blank"
      rel="noopener"
      aria-label="Escribir por WhatsApp (se abre en una pestaña nueva)"
    >
      <app-icon name="whatsapp" [size]="30" [strokeWidth]="2" />
    </a>
  `,
})
export class WhatsappFloat {
  protected readonly url = whatsappUrl(MENSAJE_CONSULTA);
  protected readonly oculto = signal(false);

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const seccion = document.getElementById('cotizar');
      if (!seccion || typeof IntersectionObserver === 'undefined') {
        return;
      }
      const observer = new IntersectionObserver(([entrada]) => this.oculto.set(entrada.isIntersecting), {
        threshold: 0.05,
      });
      observer.observe(seccion);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
