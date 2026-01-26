import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AddonSharedService {


  private nombreAddon = '';
  private token = '';

  /**
   * Guarda el nombre del addon y el token en memoria y localStorage.
   */
  setAddon(nombre: string, token: string): void {
    this.nombreAddon = nombre;
    this.token = token;

    localStorage.setItem('addon.addon', nombre);
    localStorage.setItem('addon.component', token);
  }


  /**
   * Recupera los datos del addon desde memoria o localStorage.
   */
  getAddon(): { addon: string; component: string } {
    if (!this.nombreAddon || !this.token) {
      this.nombreAddon = localStorage.getItem('addon.addon') || '';
      this.token = localStorage.getItem('addon.component') || '';
    }

    return {
      addon: this.nombreAddon,
      component: this.token
    };
  }

  /**
   * Limpia los datos del addon.
   */
  clear(): void {
    this.nombreAddon = '';
    this.token = '';
    localStorage.removeItem('addon.addon');
    localStorage.removeItem('addon.component');
  }

  /**
   * Verifica si hay datos de addon disponibles.
   */
  hasAddon(): boolean {
    return !!(this.getAddon().addon && this.getAddon().component);
  }
}
