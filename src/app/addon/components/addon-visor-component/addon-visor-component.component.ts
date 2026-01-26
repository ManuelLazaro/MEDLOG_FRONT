import {Component, Input} from '@angular/core';
import {AddonSharedService} from "@root/shared/addon-shared.service";
import {Config} from "@root/config";

@Component({
  selector: 'app-addon-visor-component',
  standalone: true,
  imports: [],
  templateUrl: './addon-visor-component.component.html',
  styleUrl: './addon-visor-component.component.scss'
})
export class AddonVisorComponentComponent {

  constructor(private addonSharedService: AddonSharedService) {


    this.nombreModulo=this.addonSharedService.getAddon().addon.replaceAll(" ","-");
    this.rootComponent=this.addonSharedService.getAddon().component;
    console.log('Nombre del módulo:', this.nombreModulo);
    console.log('Componente raíz:', this.rootComponent);


  }

  private scripts: HTMLScriptElement[] = [];
  private estilos: HTMLLinkElement[] = [];

  ngOnDestroy(): void {

    this.scripts.forEach(s => s.remove());
    this.estilos.forEach(e => e.remove());
    const contenedor = document.getElementById('visor-modulo');
    if (contenedor) contenedor.innerHTML = '';
    window.location.reload();
  }

  @Input() nombreModulo = ''; // ej: "reporte-ventas"
  private backendBaseUrl = Config.API_URL_ADDON+'/addons/public/angular';

  rootComponent = "";


  ngOnInit() {
    this.verificarYCargar();
  }

  ngOnChanges() {
    this.verificarYCargar();
  }

  private verificarYCargar() {
    if (this.rootComponent) {
      this.cargarModulo(this.rootComponent);
    }
  }

  private async cargarModulo(nombre: string) {
    const base = `${this.backendBaseUrl}/${this.nombreModulo}/bundle`;

    const yaCargado = document.querySelector(`script[src*="${this.nombreModulo}/bundle/main.js"]`);
    if (yaCargado) return this.render(nombre);


    await this.insertarScript(`${base}/polyfills.js`);
    await this.insertarScript(`${base}/main.js`);
    this.insertarEstilo(`${base}/styles.css`);
    this.render(nombre);


  }

  private insertarScript(src: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src + `?t=${Date.now()}`;
      script.type = 'text/javascript';
      script.onload = () => resolve();
      script.onerror = () => reject(`Fallo cargando ${src}`);
      document.body.appendChild(script);
      this.scripts.push(script);
    });
  }

  private insertarEstilo(href: string) {
    if (document.querySelector(`link[href="${href}"]`)) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href + `?t=${Date.now()}`;
    document.head.appendChild(link);
    this.estilos.push(link);
  }

  private render(nombre: string) {
    const tag = nombre;
    const contenedor = document.getElementById('visor-modulo');
    if (contenedor) {
      contenedor.innerHTML = '';

      const elemento = document.createElement(tag);
      (elemento as any).token = "este es el token del padre"; // ← Aquí le pasas el token

      contenedor.appendChild(elemento);
    }
  }
}
