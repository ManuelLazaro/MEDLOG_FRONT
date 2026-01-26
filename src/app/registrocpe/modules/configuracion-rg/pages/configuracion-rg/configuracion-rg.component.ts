import {Component, OnInit, ChangeDetectorRef, AfterViewInit} from '@angular/core';
import {RgServiceService} from "@root/registrocpe/modules/configuracion-rg/services/rg-service.service";
import {NzSpinComponent} from "ng-zorro-antd/spin";
import {FormsModule} from "@angular/forms";
import {catchError, EMPTY, finalize, forkJoin, Subject, takeUntil} from "rxjs";

import * as XLSX from 'xlsx';
import {
  CargosConfigComponent
} from "@root/registrocpe/modules/configuracion-rg/components/cargos-config/cargos-config.component";
import {
  LiberacionConfigComponent
} from "@root/registrocpe/modules/configuracion-rg/components/liberacion-config/liberacion-config.component";
import {JsonPipe} from "@angular/common";
import {
  SearchableSelectComponent
} from "@root/registrocpe/modules/configuracion-rg/components/searchable-select/searchable-select.component";

interface SelectOption {
  label: string;
  value: string;
}

interface AreaModel {
  label: string;
  value: string;
  uuid: number;
}

interface AreaCecoModel {
  id: number;
  area: string;
  objeto: string;
  tipo: string;
  uuid: number;
}

// Nueva interfaz para la estructura de árbol
interface ObjetoNode {
  id?: number;
  nombre: string;
  valor: string;
  uuid: number;
  expanded?: boolean;
  // Informaci��n del Excel cargado específico para este objeto
  excelData?: {
    fileName: string; data: any[][]; uploadDate: Date;
  };
}

interface TipoNode {
  nombre: string;
  uuid: number;
  objetos: ObjetoNode[];
  expanded?: boolean;
}

interface AreaNode {
  nombre: string;
  descripcion: string;
  uuid: number;
  tipos: TipoNode[];
  expanded?: boolean;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

interface AreaCecoData {
  areas: SelectOption[];
  cecos: SelectOption[];
  ordenes: SelectOption[];
  pep: SelectOption[];
}

interface AprobacionConfig {
  area: string;
  nivelAprobacion: number;
  montoMinimo: number;
  montoMaximo: number;
  aprobador: string;
  cargoAprobador: string;
  activo: boolean;
  uuid?: number;
}

interface AprobadorOption {
  label: string;
  value: string;
}

// Nuevas interfaces para cargos
interface CargoModel {
  id?: number;
  nombre: string;
  descripcion: string;

  activo: boolean;
  uuid: number;
}

interface AreaCargoModel {
  id?: number;
  area: string;
  cargo: string;

  activo: boolean;
  uuid: number;
}


@Component({
  selector: 'app-configuracion-rg',
  standalone: true,
  templateUrl: './configuracion-rg.component.html',
  providers: [RgServiceService],
  imports: [ FormsModule, CargosConfigComponent, LiberacionConfigComponent, SearchableSelectComponent],
  styleUrl: './configuracion-rg.component.scss'
})
export class ConfiguracionRgComponent implements OnInit, AfterViewInit {


  // Propiedades para aprobaciones
  aprobaciones: AprobacionConfig[] = [];
  aprobadores: AprobadorOption[] = [];

  // Nuevas propiedades para cargos
  cargos: CargoModel[] = [];
  areasCargos: AreaCargoModel[] = [];

  readonly TIPOS: string[] = ["CENTRO DE COSTO", "ELEMENTO PEP", "ORDEN"];

  loading = false;
  showValidationErrors = false;
  areasCeco: AreaCecoModel[] = [];
  areasTabla: any[] = [];

  // Nueva propiedad para la estructura de árbol
  areasTree: AreaNode[] = [];

  // Propiedad para manejar la configuración activa
  activeConfig: 'areas' | 'aprobaciones' | 'cargos' = 'areas';

  areas: string[] = [];
  cecos: SelectOption[] = [];
  orden: SelectOption[] = [];
  pep: SelectOption[] = [];

  // RxJS cleanup
  private readonly destroy$ = new Subject<void>();

  constructor(
    private rgService: RgServiceService,
    private cdr: ChangeDetectorRef
  ) {
  }

  // Métodos para manejar eventos de cargos
  onGuardarCargos(): void {
    this.showValidationErrors = true;
    if (!this.validateCargos()) return;

    this.setLoadingState(true);
    const payload = this.cargos.map(({nombre, descripcion, activo}) => ({
      nombre, descripcion, activo
    }));

    this.rgService.crearCargos(payload).pipe(takeUntil(this.destroy$), finalize(() => this.setLoadingState(false)), catchError(error => {
      this.handleError('Error al guardar los cargos', error);
      return EMPTY;
    })).subscribe({
      next: (response: any) => {
        if (response?.success) {
          this.showSuccess("Cargos guardados correctamente");
          this.showValidationErrors = false;
          this.loadCargosData();
        } else {
          this.showError("Error al guardar los cargos");
        }
      }
    });
  }

  onAgregarCargo(): void {
    this.showValidationErrors = false;
    const nuevoCargo: CargoModel = {
      nombre: '', descripcion: '', activo: true, uuid: this.generateUuid()
    };
    this.cargos = [...this.cargos, nuevoCargo];
  }

  onBorrarCargo(cargo: CargoModel): void {
    if (!cargo?.uuid) return;
    this.cargos = this.cargos.filter(item => item.uuid !== cargo.uuid);
  }

  onToggleActivoCargo(cargo: CargoModel): void {
    cargo.activo = !cargo.activo;
  }

  onAgregarAreaCargo(): void {
    this.showValidationErrors = false;
    const nuevaAreaCargo: AreaCargoModel = {
      area: '', cargo: '', activo: true, uuid: this.generateUuid()
    };
    this.areasCargos = [...this.areasCargos, nuevaAreaCargo];
  }

  onBorrarAreaCargo(areaCargo: AreaCargoModel): void {
    if (!areaCargo?.uuid) return;
    this.areasCargos = this.areasCargos.filter(item => item.uuid !== areaCargo.uuid);
  }

  onGuardarAreasCargos(): void {
    this.showValidationErrors = true;
    if (!this.validateAreasCargos()) return;

    this.setLoadingState(true);
    const payload = this.areasCargos.map(({area, cargo, activo}) => ({
      area, cargo, activo
    }));

    this.rgService.crearAreasCargos(payload).pipe(takeUntil(this.destroy$), finalize(() => this.setLoadingState(false)), catchError(error => {
      this.handleError('Error al guardar las áreas-cargos', error);
      return EMPTY;
    })).subscribe({
      next: (response: any) => {
        if (response?.success) {
          this.showSuccess("Relaciones área-cargo guardadas correctamente");
          this.showValidationErrors = false;
          this.loadCargosData();
        } else {
          this.showError("Error al guardar las relaciones área-cargo");
        }
      }
    });
  }

  onToggleActivoAreaCargo(areaCargo: AreaCargoModel): void {
    areaCargo.activo = !areaCargo.activo;
  }

  ngOnInit(): void {
    this.loadInitialData();
  }

  ngAfterViewInit(): void {
    // Lógica adicional después de que la vista del componente ha sido inicializada
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  guardar(): void {


    this.setLoadingState(true);

    const payload = this.areasCeco.map(({area, objeto, tipo}) => ({
      area, objeto, tipo
    }));

    this.rgService.crearAreaCeco(payload).pipe(takeUntil(this.destroy$), finalize(() => this.setLoadingState(false)), catchError(error => {
      this.handleError('Error al guardar los registros', error);
      return EMPTY;
    })).subscribe({
      next: (response) => {
        if (response?.success) {
          this.showSuccess("Registros guardados correctamente");
          this.showValidationErrors = false;
          this.loadRegistrosData();
        } else {
          this.showError("Error al guardar los registros");
        }
      }
    });
  }

  agregarRegistro(): void {
    this.showValidationErrors = false;

    const nuevoRegistro: AreaCecoModel = {
      id: 0, area: '', objeto: '', tipo: '', uuid: this.generateUuid()
    };

    this.areasCeco = [...this.areasCeco, nuevoRegistro];
  }

  borrar(fila: AreaCecoModel): void {
    if (!fila?.uuid) return;

    this.areasCeco = this.areasCeco.filter(item => item.uuid !== fila.uuid);
  }

  borrarArea(fila: any): void {
    if (!fila?.uuid) return;

    this.areasTabla = this.areasTabla.filter(item => item.uuid !== fila.uuid);
  }

  handleError(message: string, error: any): void {
    console.error(message, error);
    this.showError(message);
  }

  trackByUuid(index: number, item: AreaCecoModel): number {
    return item.uuid;
  }

  guardarArea() {
    this.showValidationErrors = true;
    this.setLoadingState(true);

    const payload = this.areasTabla.map(({label, value, uuid}) => ({
      label, value
    }));

    this.rgService.crearArea(payload).pipe(takeUntil(this.destroy$), finalize(() => this.setLoadingState(false)), catchError(error => {
      this.handleError('Error al guardar los registros', error);
      return EMPTY;
    })).subscribe({
      next: (response) => {
        if (response?.success) {
          this.showSuccess("Registros guardados correctamente");
          this.showValidationErrors = false;
          this.loadInitialData();
        } else {
          this.showError("Error al guardar los registros");
        }
      }
    });
  }

  agregarRegistroArea() {
    this.showValidationErrors = false;

    const nuevoRegistro: AreaModel = {

      label: '', value: '', uuid: this.generateUuid()
    };

    this.areasTabla = [...this.areasTabla, nuevoRegistro];
  }

  // Hacer público este método para usarlo en el template
  public getObjetoNombrePublic(valor: string, tipo: string): string {
    return this.getObjetoNombre(valor, tipo);
  }

  // Métodos para expandir/contraer nodos
  toggleAreaExpansion(area: AreaNode): void {
    area.expanded = !area.expanded;
  }

  toggleTipoExpansion(tipo: TipoNode): void {
    tipo.expanded = !tipo.expanded;
  }

  // Métodos para agregar nuevos nodos
  agregarNuevaArea(): void {
    const nuevaArea: AreaNode = {
      nombre: '', descripcion: '', uuid: this.generateUuid(), tipos: [], expanded: true
    };
    this.areasTree.push(nuevaArea);
  }

  agregarNuevoTipo(area: AreaNode): void {
    const nuevoTipo: TipoNode = {
      nombre: '', uuid: this.generateUuid(), objetos: [], expanded: true
    };
    area.tipos.push(nuevoTipo);
  }

  agregarNuevoObjeto(area: AreaNode, tipo: TipoNode): void {
    const nuevoObjeto: ObjetoNode = {
      nombre: '', valor: '', uuid: this.generateUuid(), expanded: false
    };
    tipo.objetos.push(nuevoObjeto);
  }

  // Métodos para eliminar nodos
  eliminarArea(area: AreaNode): void {
    this.areasTree = this.areasTree.filter(a => a.uuid !== area.uuid);
  }

  eliminarTipo(area: AreaNode, tipo: TipoNode): void {
    area.tipos = area.tipos.filter(t => t.uuid !== tipo.uuid);
  }

  eliminarObjeto(tipo: TipoNode, objeto: ObjetoNode): void {
    tipo.objetos = tipo.objetos.filter(o => o.uuid !== objeto.uuid);
  }

  // Método para obtener opciones de objetos según el tipo
  getObjetosOptions(tipo: string): SelectOption[] {
    switch (tipo) {
      case 'CENTRO DE COSTO':
        return this.cecos;
      case 'ORDEN':
        return this.orden;
      case 'ELEMENTO PEP':
        return this.pep;
      default:
        return [];
    }
  }

  // Método para guardar la estructura de árbol
  guardarArbol(): void {
    this.setLoadingState(true);

    // Convertir estructura de árbol a formato API
    const areasPayload: any[] = [];
    const registrosPayload: any[] = [];


    console.log(this.areasTree)

    this.areasTree.forEach(area => {
      // Guardar área
      if (area.nombre && area.descripcion) {
        areasPayload.push({
          label: area.descripcion, value: area.nombre
        });
      }

      // Guardar registros
      area.tipos.forEach(tipo => {
        tipo.objetos.forEach(objeto => {
          if (area.nombre && tipo.nombre && objeto.valor) {
            registrosPayload.push({
              area: area.nombre, tipo: tipo.nombre, objeto: objeto.valor
            });
          }
        });
      });
    });

    // Guardar áreas y registros
    forkJoin({
      areas: this.rgService.crearArea(areasPayload), registros: this.rgService.crearAreaCeco(registrosPayload)
    }).pipe(takeUntil(this.destroy$), finalize(() => this.setLoadingState(false)), catchError(error => {
      this.handleError('Error al guardar la configuración', error);
      return EMPTY;
    })).subscribe({
      next: (response) => {
        if (response.areas?.success && response.registros?.success) {
          this.showSuccess("Configuración guardada correctamente");
          this.loadInitialData();
        } else {
          this.showError("Error al guardar la configuración");
        }
      }
    });
  }

  // Track by functions para ngFor
  trackAreaByUuid(index: number, item: AreaNode): number {
    return item.uuid;
  }

  trackTipoByUuid(index: number, item: TipoNode): number {
    return item.uuid;
  }

  trackObjetoByUuid(index: number, item: ObjetoNode): number {
    return item.uuid;
  }

  // ========== MÉTODOS PARA ESTRUCTURA DE ÁRBOL ==========

  // Método para manejar la carga de archivo Excel para CeCos
  onFileChangeCecos(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.processExcelFile(file, 'CECOS');
    }
    // Limpiar el input
    event.target.value = '';
  }

  // Método para manejar la carga de archivo Excel para Órdenes
  onFileChangeOrdenes(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.processExcelFile(file, 'ORDENES');
    }
    // Limpiar el input
    event.target.value = '';
  }

  // Método para manejar la carga de archivo Excel para Elementos PEP
  onFileChangePep(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.processExcelFile(file, 'PEP');
    }
    // Limpiar el input
    event.target.value = '';
  }

  // Método para descargar plantilla Excel
  descargarPlantillaExcel(tipo: 'CECOS' | 'ORDENES' | 'PEP'): void {
    // Crear datos de ejemplo para la plantilla
    const data = [['Código', 'Descripción'], ['001', 'Ejemplo 1'], ['002', 'Ejemplo 2'], ['003', 'Ejemplo 3']];

    // Crear libro de trabajo
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(data);

    // Agregar la hoja al libro
    const sheetName = tipo === 'CECOS' ? 'CeCos' : tipo === 'ORDENES' ? 'Órdenes' : 'ElementosPEP';
    XLSX.utils.book_append_sheet(wb, ws, sheetName);

    // Descargar el archivo
    const fileName = `Plantilla_${tipo.toLowerCase()}.xlsx`;
    XLSX.writeFile(wb, fileName);

    this.showSuccess(`Plantilla ${fileName} descargada correctamente`);
  }

  // Método para limpiar listas
  limpiarLista(tipo: 'CECOS' | 'ORDENES' | 'PEP'): void {
    const confirmacion = confirm(`¿Está seguro de que desea limpiar toda la lista de ${tipo}?`);

    if (confirmacion) {
      switch (tipo) {
        case 'CECOS':
          this.cecos = [];
          this.showSuccess('Lista de CeCos limpiada');
          break;
        case 'ORDENES':
          this.orden = [];
          this.showSuccess('Lista de Órdenes limpiada');
          break;
        case 'PEP':
          this.pep = [];
          this.showSuccess('Lista de Elementos PEP limpiada');
          break;
      }

      // Reconstruir el árbol
      this.buildTreeStructure();
    }
  }

  // Método para manejar la carga de Excel específico para un tipo
  onFileChangeTipo(event: any, area: AreaNode, tipo: TipoNode): void {
    const file = event.target.files[0];
    if (file) {
      this.processExcelFileTipo(file, area, tipo);
    }
    // Limpiar el input
    event.target.value = '';
  }

  // Método para cambiar el tipo de configuración activa
  setActiveConfig(config: 'areas' | 'aprobaciones' | 'cargos'): void {
    this.activeConfig = config;
  }

  private validateCargos(): boolean {
    if (!this.cargos.length) {
      this.showError("No hay cargos para guardar");
      return false;
    }

    const invalidRecords = this.cargos.filter(cargo => !cargo.nombre?.trim() || !cargo.descripcion?.trim() );

    if (invalidRecords.length > 0) {
      this.showError("Todos los campos son obligatorios ");
      return false;
    }

    return true;
  }

  private validateAreasCargos(): boolean {
    if (!this.areasCargos.length) {
      this.showError("No hay relaciones área-cargo para guardar");
      return false;
    }

    const invalidRecords = this.areasCargos.filter(areaCargo => !areaCargo.area?.trim() || !areaCargo.cargo?.trim());

    if (invalidRecords.length > 0) {
      this.showError("Todos los campos son obligatorios");
      return false;
    }

    return true;
  }

  private loadCargosData(): void {
    this.setLoadingState(true);

    forkJoin({
      areasCargos: this.rgService.cargarAreasCargos()
    }).pipe(takeUntil(this.destroy$), finalize(() => this.setLoadingState(false)), catchError(error => {
      this.handleError('Error cargando datos de cargos', error);
      return EMPTY;
    })).subscribe({
      next: ({areasCargos}) => {

        this.processAreasCargosData(areasCargos);
      }
    });
  }

  private processCargosData(response: ApiResponse<any[]>): void {
    if (!response?.data) return;

    this.cargos = response.data.map(item => ({
      id: item.id,
      nombre: item.nombre,
      descripcion: item.descripcion,
      activo: item.activo,
      uuid: item.uuid || this.generateUuid()
    }));
  }

  // Procesar datos de áreas-cargos
  private processAreasCargosData(response: ApiResponse<any[]>): void {
    if (!response?.data) return;

    // Procesar las relaciones área-cargo
    this.areasCargos = response.data.map(item => ({
      id: item.id,
      area: item.area,
      cargo: item.cargo,
      activo: item.estado, // Mapear 'estado' del backend a 'activo' en el frontend
      uuid: item.uuid || this.generateUuid()
    }));

    this.cargos = response.data.map(item=>{

      return {
        id: item.id, nombre: item.cargo, descripcion: '', activo: item.estado, uuid: this.generateUuid()
      }

    });


   /* // Extraer cargos únicos de las relaciones área-cargo
    const cargosUnicos = new Map<string, CargoModel>();

    response.data.forEach(item => {
      if (item.cargo && !cargosUnicos.has(item.cargo)) {
        cargosUnicos.set(item.cargo, {
          id: undefined, // No tenemos ID específico del cargo
          nombre: item.cargo,
          descripcion: item.cargo, // Usar el nombre como descripción por defecto
          activo: item.estado,
          uuid: this.generateUuid()
        });
      }
    });

    // Convertir el Map a array
    this.cargos = Array.from(cargosUnicos.values());
*/
    console.log('Cargos extraídos:', this.cargos.length);
    console.log('Áreas-Cargos:', this.areasCargos.length);
  }

  private loadInitialData(): void {
    this.setLoadingState(true);

    forkJoin({
      registros: this.rgService.cargarRegistroAreaCeco(),
      opciones: this.rgService.cargarAreaCeco(),
      areas: this.rgService.cargarAreas(),
      areasCargos: this.rgService.cargarAreasCargos() // Esta API trae tanto cargos como áreas-cargos
    }).pipe(
      takeUntil(this.destroy$),
      finalize(() => this.setLoadingState(false)),
      catchError(error => {
        this.handleError('Error cargando datos iniciales', error);
        return EMPTY;
      })
    ).subscribe({
      next: ({registros, opciones, areas, areasCargos}) => {
        this.processRegistrosData(registros);
        this.processOpcionesData(opciones);
        this.processAreasCargosData(areasCargos); // Procesamos áreas-cargos y extraemos cargos únicos

        this.areasTabla = areas.data.map(value => ({
          label: value.label,
          value: value.value,
          uuid: this.generateUuid()
        }));

        // Construir estructura de árbol
        this.buildTreeStructure();
      }
    });
  }

  private processRegistrosData(response: ApiResponse<any[]>): void {
    if (!response?.data) return;

    this.areasCeco = response.data.map(item => ({
      id: item.id, area: item.area, objeto: item.objeto, tipo: item.tipo, uuid: this.generateUuid()
    }));
  }

  private processOpcionesData(response: ApiResponse<AreaCecoData>): void {
    if (!response?.success || !response?.data) return;

    const {areas, cecos, ordenes, pep} = response.data;

    this.areas = this.mapToLabels(areas);
    this.cecos = this.mapToOptions(cecos);
    this.orden = this.mapToOptions(ordenes);
    this.pep = this.mapToOptions(pep);
  }

  private mapToLabels(items: SelectOption[]): string[] {
    return items?.map(item => item.label) || [];
  }

  private mapToOptions(items: SelectOption[]): SelectOption[] {
    return items?.map(item => ({
      label: item.label, value: item.value
    })) || [];
  }

  private loadRegistrosData(): void {
    this.rgService.cargarRegistroAreaCeco().pipe(takeUntil(this.destroy$), catchError(error => {
      this.handleError('Error recargando datos', error);
      return EMPTY;
    })).subscribe({
      next: (response) => this.processRegistrosData(response)
    });
  }

  // ========== MÉTODOS PARA CARGA DE EXCEL ==========

  private validateData(): boolean {
    if (!this.areasCeco.length) {
      this.showError("No hay registros para guardar");
      return false;
    }

    const invalidRecords = this.areasCeco.filter(record => !record.area?.trim() || !record.objeto?.trim() || !record.tipo?.trim());

    if (invalidRecords.length > 0) {
      this.showError("Todos los campos son obligatorios");
      return false;
    }

    return true;
  }

  private generateUuid(): number {
    return Date.now() + Math.random();
  }

  private setLoadingState(loading: boolean): void {
    this.loading = loading;
    // Forzar detección de cambios para evitar ExpressionChangedAfterItHasBeenCheckedError
    this.cdr.detectChanges();
  }

  private showSuccess(message: string): void {

    alert(message);
  }

  private showError(message: string): void {
    alert(message);
  }

  private buildTreeStructure(): void {
    // Crear áreas base desde areasTabla
    const areasMap = new Map<string, AreaNode>();

    // Inicializar áreas
    this.areasTabla.forEach(area => {
      if (!areasMap.has(area.value)) {
        areasMap.set(area.value, {
          nombre: area.value, descripcion: area.label, uuid: area.uuid, tipos: [], expanded: true
        });
      }
    });

    // Procesar registros existentes y agrupar por área y tipo
    this.areasCeco.forEach(registro => {
      let areaNode = areasMap.get(registro.area);

      if (!areaNode) {
        // Crear área si no existe
        areaNode = {
          nombre: registro.area, descripcion: registro.area, uuid: this.generateUuid(), tipos: [], expanded: true
        };
        areasMap.set(registro.area, areaNode);
      }

      // Buscar o crear tipo
      let tipoNode = areaNode.tipos.find(t => t.nombre === registro.tipo);
      if (!tipoNode) {
        tipoNode = {
          nombre: registro.tipo, uuid: this.generateUuid(), objetos: [], expanded: true
        };
        areaNode.tipos.push(tipoNode);
      }

      // Agregar objeto
      const objetoNode: ObjetoNode = {
        id: registro.id,
        nombre: this.getObjetoNombre(registro.objeto, registro.tipo),
        valor: registro.objeto,
        uuid: registro.uuid,
        expanded: false
      };

      tipoNode.objetos.push(objetoNode);
    });

    this.areasTree = Array.from(areasMap.values());
  }

  private getObjetoNombre(valor: string, tipo: string): string {
    let opciones: SelectOption[] = [];

    switch (tipo) {
      case 'CENTRO DE COSTO':
        opciones = this.cecos;
        break;
      case 'ORDEN':
        opciones = this.orden;
        break;
      case 'ELEMENTO PEP':
        opciones = this.pep;
        break;
    }

    const opcion = opciones.find(o => o.value === valor);
    return opcion?.label || valor;
  }

  // ========== MÉTODOS PARA CARGA DE EXCEL POR TIPO ==========

  // Método principal para procesar archivos Excel
  private processExcelFile(file: File, tipo: 'CECOS' | 'ORDENES' | 'PEP'): void {
    this.setLoadingState(true);

    const reader = new FileReader();
    reader.onload = (e: any) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, {type: 'array'});

        // Obtener la primera hoja
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];

        // Convertir a JSON con tipado correcto
        const jsonData = XLSX.utils.sheet_to_json(worksheet, {header: 1}) as any[][];

        // Procesar datos según el tipo
        this.processExcelData(jsonData, tipo);

      } catch (error) {
        this.handleError('Error al procesar el archivo Excel', error);
      } finally {
        this.setLoadingState(false);
      }
    };

    reader.readAsArrayBuffer(file);
  }

  // Procesar los datos del Excel según el tipo
  private processExcelData(data: any[][], tipo: 'CECOS' | 'ORDENES' | 'PEP'): void {
    if (!data || data.length < 2) {
      this.showError('El archivo Excel debe tener al menos una fila de encabezado y una fila de datos');
      return;
    }

    // Saltar la primera fila (encabezados) y procesar el resto
    const records: SelectOption[] = [];

    for (let i = 1; i < data.length; i++) {
      const row = data[i];

      // Esperamos al menos 2 columnas: value (código) y label (descripción)
      if (row && row.length >= 2 && row[0] && row[1]) {
        records.push({
          value: String(row[0]).trim(), label: String(row[1]).trim()
        });
      }
    }

    if (records.length === 0) {
      this.showError('No se encontraron registros válidos en el archivo Excel');
      return;
    }

    // Actualizar las listas según el tipo
    switch (tipo) {
      case 'CECOS':
        this.cecos = [...this.cecos, ...records];
        this.showSuccess(`Se agregaron ${records.length} CeCos desde el archivo Excel`);
        break;
      case 'ORDENES':
        this.orden = [...this.orden, ...records];
        this.showSuccess(`Se agregaron ${records.length} Órdenes desde el archivo Excel`);
        break;
      case 'PEP':
        this.pep = [...this.pep, ...records];
        this.showSuccess(`Se agregaron ${records.length} Elementos PEP desde el archivo Excel`);
        break;
    }

    // Reconstruir el árbol con los nuevos datos
    this.buildTreeStructure();
  }

  // Procesar archivo Excel específico para un tipo y reemplazar todos sus objetos
  private processExcelFileTipo(file: File, area: AreaNode, tipo: TipoNode): void {
    this.setLoadingState(true);

    const reader = new FileReader();
    reader.onload = (e: any) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, {type: 'array'});

        // Obtener la primera hoja
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];

        // Convertir a JSON con tipado correcto
        const jsonData = XLSX.utils.sheet_to_json(worksheet, {header: 1}) as any[][];

        // Procesar datos según el tipo
        this.processExcelDataTipo(jsonData, area, tipo, file.name);

      } catch (error) {
        this.handleError('Error al procesar el archivo Excel', error);
      } finally {
        this.setLoadingState(false);
      }
    };

    reader.readAsArrayBuffer(file);
  }

  // ========== MÉTODOS PARA NAVEGACIÓN DE CONFIGURACIONES ==========

  // Procesar los datos del Excel para un tipo específico
  private processExcelDataTipo(data: any[][], area: AreaNode, tipo: TipoNode, fileName: string): void {
    if (!data || data.length < 2) {
      this.showError('El archivo Excel debe tener al menos una fila de encabezado y una fila de datos');
      return;
    }

    // Saltar la primera fila (encabezados) y procesar el resto
    const records: SelectOption[] = [];

    for (let i = 1; i < data.length; i++) {
      const row = data[i];

      // Esperamos al menos 2 columnas: value (código) y label (descripción)
      if (row && row.length >= 2 && row[0] && row[1]) {
        records.push({
          value: String(row[0]).trim(), label: String(row[1]).trim()
        });
      }
    }

    if (records.length === 0) {
      this.showError('No se encontraron registros válidos en el archivo Excel');
      return;
    }

    // Reemplazar las listas globales según el tipo
    switch (tipo.nombre) {
      case 'CENTRO DE COSTO':
        this.cecos = records;
        break;
      case 'ORDEN':
        this.orden = records;
        break;
      case 'ELEMENTO PEP':
        this.pep = records;
        break;
      default:
        this.showError('Tipo no reconocido');
        return;
    }

    // Limpiar todos los objetos existentes de este tipo
    tipo.objetos = [];

    // Crear nuevos objetos a partir de los datos del Excel
    records.forEach(record => {
      const nuevoObjeto: ObjetoNode = {
        nombre: record.label, valor: record.value, uuid: this.generateUuid(), expanded: false
      };
      tipo.objetos.push(nuevoObjeto);
    });

    this.showSuccess(`Excel "${fileName}" procesado correctamente. Se reemplazaron ${records.length} objetos en ${area.nombre} → ${tipo.nombre}`);

    // Reconstruir el árbol con los nuevos datos
    this.buildTreeStructure();
  }
}
