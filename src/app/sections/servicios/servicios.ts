import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Icon, IconName } from '../../shared/icon/icon';

interface Servicio {
  icono: IconName;
  titulo: string;
  texto: string;
}

@Component({
  selector: 'app-servicios',
  imports: [Icon],
  templateUrl: './servicios.html',
  styleUrl: './servicios.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Servicios {
  protected readonly servicios: Servicio[] = [
    {
      icono: 'torno',
      titulo: 'Torno convencional y CNC',
      texto: 'Mecanizado de ejes, bujes, poleas, flanges y piezas cilíndricas con tolerancias de precisión.',
    },
    {
      icono: 'fresadora',
      titulo: 'Fresadora',
      texto: 'Chaveteros, ranurados, planeado y piezas prismáticas según plano.',
    },
    {
      icono: 'soldadura',
      titulo: 'Soldadura',
      texto: 'Unión, relleno y reparación de componentes y estructuras metálicas.',
    },
    {
      icono: 'fabricacion',
      titulo: 'Fabricación metalmecánica',
      texto: 'Desarrollo y fabricación de componentes y estructuras metálicas a medida.',
    },
    {
      icono: 'reparacion',
      titulo: 'Reparación de componentes',
      texto: 'Recuperación de piezas mecánicas desgastadas o dañadas para volver a operar.',
    },
    {
      icono: 'mantenimiento',
      titulo: 'Mantenimiento',
      texto: 'Mantención de componentes y estructuras para reducir detenciones de su operación.',
    },
  ];
}
