import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SITE } from '../../core/config/site.config';

@Component({
  selector: 'app-trabajos',
  templateUrl: './trabajos.html',
  styleUrl: './trabajos.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Trabajos {
  protected readonly trabajos = SITE.trabajos;
}
