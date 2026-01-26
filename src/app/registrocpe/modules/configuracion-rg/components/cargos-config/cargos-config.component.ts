import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NzSpinComponent } from 'ng-zorro-antd/spin';

export interface CargoModel {
  id?: number;
  nombre: string;
  descripcion: string;

  activo: boolean;
  uuid: number;
}

export interface AreaCargoModel {
  id?: number;
  area: string;
  cargo: string;

  activo: boolean;
  uuid: number;
}

@Component({
  selector: 'app-cargos-config',
  standalone: true,
  imports: [CommonModule, FormsModule, NzSpinComponent],
  templateUrl: './cargos-config.component.html',
  styleUrl: './cargos-config.component.scss'
})
export class CargosConfigComponent implements OnInit {
  @Input() cargos: CargoModel[] = [];
  @Input() areasCargos: AreaCargoModel[] = [];
  @Input() areas: string[] = [];
  @Input() loading = false;
  @Input() showValidationErrors = false;

  @Output() guardarCargosEvent = new EventEmitter<void>();
  @Output() agregarCargoEvent = new EventEmitter<void>();
  @Output() borrarCargoEvent = new EventEmitter<CargoModel>();
  @Output() toggleActivoCargoEvent = new EventEmitter<CargoModel>();

  @Output() guardarAreasCargosEvent = new EventEmitter<void>();
  @Output() agregarAreaCargoEvent = new EventEmitter<void>();
  @Output() borrarAreaCargoEvent = new EventEmitter<AreaCargoModel>();
  @Output() toggleActivoAreaCargoEvent = new EventEmitter<AreaCargoModel>();

  activeTab: 'cargos' | 'areas-cargos' = 'cargos';

  ngOnInit(): void {
    // Inicialización del componente
  }

  // Métodos para manejar eventos de cargos
  onGuardarCargos(): void {
    this.guardarCargosEvent.emit();
  }

  onAgregarCargo(): void {
    this.agregarCargoEvent.emit();
  }

  onBorrarCargo(cargo: CargoModel): void {
    this.borrarCargoEvent.emit(cargo);
  }

  onToggleActivoCargo(cargo: CargoModel): void {
    this.toggleActivoCargoEvent.emit(cargo);
  }

  // Métodos para manejar eventos de áreas-cargos
  onGuardarAreasCargos(): void {
    this.guardarAreasCargosEvent.emit();
  }

  onAgregarAreaCargo(): void {
    this.agregarAreaCargoEvent.emit();
  }

  onBorrarAreaCargo(areaCargo: AreaCargoModel): void {
    this.borrarAreaCargoEvent.emit(areaCargo);
  }

  onToggleActivoAreaCargo(areaCargo: AreaCargoModel): void {
    this.toggleActivoAreaCargoEvent.emit(areaCargo);
  }

  // Métodos auxiliares
  setActiveTab(tab: 'cargos' | 'areas-cargos'): void {
    this.activeTab = tab;
  }

  trackCargoByUuid(index: number, item: CargoModel): number {
    return item.uuid;
  }

  trackAreaCargoByUuid(index: number, item: AreaCargoModel): number {
    return item.uuid;
  }

  getCargosActivos(): CargoModel[] {
    return this.cargos.filter(cargo => cargo.activo);
  }

  getNivelesDisponibles(): number[] {
    return [1, 2, 3, 4, 5];
  }

  validateCargo(cargo: CargoModel): boolean {
    if (this.showValidationErrors) {
      return !!(cargo.nombre?.trim() && cargo.descripcion?.trim() );
    }
    return true;
  }

  validateAreaCargo(areaCargo: AreaCargoModel): boolean {
    if (this.showValidationErrors) {
      return !!(areaCargo.area?.trim() && areaCargo.cargo?.trim() );
    }
    return true;
  }

  getCargoDescripcion(cargoNombre: string): string {
    const cargo = this.cargos.find(c => c.nombre === cargoNombre);
    return cargo ? cargo.descripcion : cargoNombre;
  }

  getAreasCargosGrouped(): {[key: string]: AreaCargoModel[]} {
    return this.areasCargos.reduce((acc, areaCargo) => {
      if (!acc[areaCargo.area]) {
        acc[areaCargo.area] = [];
      }
      acc[areaCargo.area].push(areaCargo);
      return acc;
    }, {} as {[key: string]: AreaCargoModel[]});
  }
}
