import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  it('crea la aplicación', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('muestra un único h1 con el titular', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const h1 = (fixture.nativeElement as HTMLElement).querySelectorAll('h1');
    expect(h1.length).toBe(1);
    expect(h1[0].textContent).toContain('Precisión que se fabrica.');
  });

  it('genera el mensaje de WhatsApp con los datos del formulario', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const texto = (fixture.nativeElement as HTMLElement).querySelector('.preview__texto')?.textContent ?? '';
    expect(texto).toContain('Hola MYAMET, quiero solicitar una cotización.');
    expect(texto).toContain('Cantidad: 1');
  });
});
