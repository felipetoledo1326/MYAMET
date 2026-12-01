/**
 * Configuración centralizada del sitio MYAMET.
 *
 * ▸ Todo lo que está entre [corchetes] es un PLACEHOLDER: reemplácelo por el dato real.
 * ▸ El número de WhatsApp se escribe solo con dígitos, con código de país y sin "+"
 *   (ej.: Chile, celular 9 1234 5678  →  '56912345678').
 */

export interface Trabajo {
  /** Nombre del trabajo (título de la tarjeta). */
  nombre: string;
  /** Rubro · proceso · material. */
  detalle: string;
  /**
   * Ruta de la foto, relativa a la carpeta `public/` (ej.: 'img/trabajos/eje-escalonado.jpg').
   * Déjela en `null` para mostrar el recuadro de "Foto del trabajo".
   */
  imagen: string | null;
  /** Texto alternativo de la foto (describa la pieza). Solo se usa si hay `imagen`. */
  alt?: string;
}

export const SITE = {
  nombre: 'MYAMET',

  /** ⚠️ REEMPLAZAR: número real de WhatsApp (solo dígitos, con código de país, sin "+"). */
  whatsappNumber: '56900000000',
  /** ⚠️ REEMPLAZAR: cómo se muestra el número en pantalla. */
  whatsappDisplay: '+56 9 [XXXX XXXX]',

  /** ⚠️ REEMPLAZAR: datos de contacto. */
  email: '[contacto@myamet.cl]',
  direccion: '[Dirección, comuna, región]',
  horario: '[Lunes a viernes, 08:30 – 18:00]',

  /** ⚠️ REEMPLAZAR: datos legales que aparecen en el pie de página. */
  rut: '[RUT empresa]',
  comunaRegion: '[Comuna, Región]',

  fundador: 'Manuel Maldonado',
  /**
   * Foto del fundador, relativa a `public/`. Para activarla, copie el archivo a
   * `public/img/manuel.jpg` y cambie el valor a 'img/manuel.jpg'.
   * Mientras sea `null` se muestra el recuadro rayado de ejemplo.
   */
  fundadorFoto: null as string | null,

  /**
   * Trabajos realizados. Para agregar uno, añada otro objeto al arreglo
   * (puede dejar `imagen: null` hasta tener la foto).
   */
  trabajos: [
    { nombre: '[Nombre del trabajo]', detalle: '[Rubro · proceso · material]', imagen: null },
    { nombre: '[Nombre del trabajo]', detalle: '[Rubro · proceso · material]', imagen: null },
    { nombre: '[Nombre del trabajo]', detalle: '[Rubro · proceso · material]', imagen: null },
  ] satisfies Trabajo[] as Trabajo[],
} as const;

/** Construye un enlace wa.me con el mensaje ya codificado. */
export function whatsappUrl(mensaje: string): string {
  const numero = SITE.whatsappNumber.replace(/\D/g, '');
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;
}

export const MENSAJE_CONSULTA = 'Hola MYAMET, quisiera consultar por un trabajo metalmecánico.';
