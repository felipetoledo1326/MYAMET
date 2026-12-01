import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal } from '@angular/core';
import { FormField, form, min, required, submit } from '@angular/forms/signals';
import { SITE, whatsappUrl } from '../../core/config/site.config';
import { Icon } from '../../shared/icon/icon';

interface Solicitud {
  nombre: string;
  empresa: string;
  servicio: string;
  material: string;
  cantidad: number;
  plazo: string;
  detalle: string;
}

@Component({
  selector: 'app-cotizacion',
  imports: [FormField, Icon],
  templateUrl: './cotizacion.html',
  styleUrl: './cotizacion.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Cotizacion {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly sitio = SITE;

  protected readonly servicios = [
    'Torno convencional / CNC',
    'Fresadora',
    'Soldadura',
    'Fabricación metalmecánica',
    'Reparación de componentes',
    'Mantenimiento',
    'Otro',
  ];

  protected readonly materiales = [
    'Acero al carbono',
    'Acero inoxidable',
    'Bronce',
    'Aluminio',
    'Fierro fundido',
    'Plásticos técnicos',
    'Por definir',
  ];

  protected readonly plazos = ['Urgente (equipo detenido)', 'Esta semana', 'Este mes', 'Sin apuro'];

  private readonly modelo = signal<Solicitud>({
    nombre: '',
    empresa: '',
    servicio: this.servicios[0],
    material: this.materiales[0],
    cantidad: 1,
    plazo: this.plazos[0],
    detalle: '',
  });

  protected readonly f = form(this.modelo, (campo) => {
    required(campo.nombre, { message: 'Ingrese su nombre.' });
    required(campo.detalle, { message: 'Describa la pieza o el trabajo que necesita.' });
    min(campo.cantidad, 1, { message: 'La cantidad debe ser 1 o más.' });
  });

  /** Mensaje que se enviará por WhatsApp (y se muestra en la vista previa). */
  protected readonly mensaje = computed(() => {
    const s = this.modelo();
    const texto = (v: string) => v.trim() || '—';
    const cantidad = Number.isFinite(s.cantidad) && s.cantidad >= 1 ? s.cantidad : 1;

    return [
      'Hola MYAMET, quiero solicitar una cotización.',
      '',
      `Nombre: ${texto(s.nombre)}`,
      `Empresa: ${texto(s.empresa)}`,
      `Trabajo: ${s.servicio}`,
      `Material: ${s.material}`,
      `Cantidad: ${cantidad}`,
      `Plazo: ${s.plazo}`,
      `Detalle: ${texto(s.detalle)}`,
    ].join('\n');
  });

  protected async enviar(evento: Event): Promise<void> {
    evento.preventDefault();

    // submit() marca todos los campos como tocados y solo ejecuta la acción si el formulario es válido.
    const enviado = await submit(this.f, async () => {
      window.open(whatsappUrl(this.mensaje()), '_blank', 'noopener');
    });

    if (!enviado) {
      const id = this.f.nombre().invalid() ? 'q-nombre' : this.f.detalle().invalid() ? 'q-detalle' : 'q-cantidad';
      this.host.nativeElement.querySelector<HTMLElement>(`#${id}`)?.focus();
    }
  }
}
