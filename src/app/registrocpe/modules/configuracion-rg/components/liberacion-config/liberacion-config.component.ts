import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil, finalize, catchError, EMPTY } from 'rxjs';
import { NzSpinComponent } from 'ng-zorro-antd/spin';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzInputNumberModule } from 'ng-zorro-antd/input-number';
import { NzSwitchModule } from 'ng-zorro-antd/switch';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzPopconfirmModule } from 'ng-zorro-antd/popconfirm';

import {
  ObjetoLiberacionForm,
  ReglaLiberacion,
  PasoLiberacion,
  AprobadorPaso,
  OperadorRegla,
  UsuarioOption,
  MonedaOption,
  SociedadOption,
  TIPOS_COTIZACION,
  OPERADORES_REGLA,
  MONEDAS_DEFAULT
}  from '../../models/liberacion.models';
import {RgServiceService} from "@root/registrocpe/modules/configuracion-rg/services/rg-service.service";


@Component({
  selector: 'app-liberacion-config',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    NzSpinComponent,
    NzButtonModule,
    NzInputModule,
    NzSelectModule,
    NzInputNumberModule,
    NzSwitchModule,
    NzModalModule,
    NzPopconfirmModule
  ],
  templateUrl: './liberacion-config.component.html',
  styleUrls: ['./liberacion-config.component.scss']
})
export class LiberacionConfigComponent implements OnInit, OnDestroy {
  @Input() loading = false;
  @Output() loadingChange = new EventEmitter<boolean>();

  // Datos principales
  objetosLiberacion: ObjetoLiberacionForm[] = [];
  usuarios: UsuarioOption[] = [];
  monedas: MonedaOption[] = MONEDAS_DEFAULT;
  sociedades: SociedadOption[] = [];

  // Opciones para dropdowns
  readonly tiposCotizacion = TIPOS_COTIZACION;
  readonly operadoresRegla = OPERADORES_REGLA;
  readonly OperadorRegla = OperadorRegla;

  // Control de validación
  showValidationErrors = false;

  // RxJS cleanup
  private readonly destroy$ = new Subject<void>();

  constructor(
    private rgService: RgServiceService,
    private message: NzMessageService
  ) {}

  ngOnInit(): void {
    this.loadInitialData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ============ CARGA DE DATOS ============
  loadInitialData(): void {
    this.setLoading(true);

    // Cargar usuarios, objetos de liberación, etc.
    Promise.all([
      this.loadUsuarios(),
      this.loadObjetosLiberacion(),
      this.loadSociedades()
    ]).finally(() => {
      this.setLoading(false);
    });
  }

  loadUsuarios(): Promise<void> {
    return new Promise((resolve) => {
      this.rgService.getUsuarios().pipe(
        takeUntil(this.destroy$),
        catchError(() => {
          this.showError('Error al cargar usuarios');
          return EMPTY;
        })
      ).subscribe({
        next: (response: any) => {
          if (response?.success) {
            this.usuarios = response.data || [];
          }
          resolve();
        },
        error: () => resolve()
      });
    });
  }

  loadObjetosLiberacion(): Promise<void> {
    return new Promise((resolve) => {
      this.rgService.getObjetosLiberacion().pipe(
        takeUntil(this.destroy$),
        catchError(() => {
          this.showError('Error al cargar objetos de liberación');
          return EMPTY;
        })
      ).subscribe({
        next: (response: any) => {
          if (response?.success) {
            this.objetosLiberacion = this.transformObjetosData(response.data || []);
          }
          resolve();
        },
        error: () => resolve()
      });
    });
  }

  loadSociedades(): Promise<void> {
    return new Promise((resolve) => {
      this.rgService.getSociedades().pipe(
        takeUntil(this.destroy$),
        catchError(() => {
          this.showError('Error al cargar sociedades');
          return EMPTY;
        })
      ).subscribe({
        next: (response: any) => {
          if (response?.success) {
            this.sociedades = response.data || [];
          }
          resolve();
        },
        error: () => resolve()
      });
    });
  }

  // ============ GESTIÓN DE OBJETOS DE LIBERACIÓN ============
  agregarObjetoLiberacion(): void {
    const nuevoObjeto: ObjetoLiberacionForm = {
      codigo: '',
      nombre: '',
      moneda: 'PEN',
      sociedad: '',
      tipoCotizacion: 'V',
      excluirAprobadoresPrevios: true,
      reglas: [],
      expanded: true,
      uuid: this.generateUuid()
    };

    this.objetosLiberacion = [...this.objetosLiberacion, nuevoObjeto];
    this.showValidationErrors = false;
  }

  eliminarObjetoLiberacion(objeto: ObjetoLiberacionForm): void {
    this.objetosLiberacion = this.objetosLiberacion.filter(o => o.uuid !== objeto.uuid);
  }

  toggleObjetoExpansion(objeto: ObjetoLiberacionForm): void {
    objeto.expanded = !objeto.expanded;
  }

  // ============ GESTIÓN DE REGLAS ============
  agregarRegla(objeto: ObjetoLiberacionForm): void {
    const nuevaRegla: ReglaLiberacion = {
      operador: OperadorRegla.MAYOR_QUE,
      montoMin: 0,
      montoMax: undefined,
      prioridad: objeto.reglas.length + 1,
      activa: true,
      pasos: [],
      expanded: true,
      uuid: this.generateUuid()
    };

    objeto.reglas = [...objeto.reglas, nuevaRegla];
  }

  eliminarRegla(objeto: ObjetoLiberacionForm, regla: ReglaLiberacion): void {
    objeto.reglas = objeto.reglas.filter(r => r.uuid !== regla.uuid);
    this.reorderPrioridades(objeto.reglas);
  }

  toggleReglaExpansion(regla: ReglaLiberacion): void {
    regla.expanded = !regla.expanded;
  }

  onOperadorChange(regla: ReglaLiberacion): void {
    // Limpiar campos según el operador seleccionado
    switch (regla.operador) {
      case OperadorRegla.MAYOR_QUE:
      case OperadorRegla.MAYOR:
      case OperadorRegla.IGUAL:
      case OperadorRegla.DIFERENTE:
        // Solo necesita montoMin
        regla.montoMax = undefined;
        break;

      case OperadorRegla.MENOR_QUE:
      case OperadorRegla.MENOR_IGUAL:
        // Solo necesita montoMax
        regla.montoMin = undefined;
        break;

      case OperadorRegla.ENTRE:
        // Necesita ambos campos, no limpiar nada
        // Si no tienen valores, inicializarlos
        if (regla.montoMin === undefined) regla.montoMin = 0;
        if (regla.montoMax === undefined) regla.montoMax = 0;
        break;

      default:
        // Para cualquier otro operador, limpiar ambos
        regla.montoMin = undefined;
        regla.montoMax = undefined;
        break;
    }
  }

  // ============ GESTIÓN DE PASOS ============
  agregarPaso(regla: ReglaLiberacion): void {
    const nuevoPaso: PasoLiberacion = {
      numeroPaso: regla.pasos.length + 1,
      aprobadores: [],
      expanded: true,
      uuid: this.generateUuid()
    };

    regla.pasos = [...regla.pasos, nuevoPaso];
  }

  eliminarPaso(regla: ReglaLiberacion, paso: PasoLiberacion): void {
    regla.pasos = regla.pasos.filter(p => p.uuid !== paso.uuid);
    this.reorderPasos(regla.pasos);
  }

  togglePasoExpansion(paso: PasoLiberacion): void {
    paso.expanded = !paso.expanded;
  }

  // ============ GESTIÓN DE APROBADORES ============
  agregarAprobador(paso: PasoLiberacion): void {
    const nuevoAprobador: AprobadorPaso = {
      idUsuario: 0,
      uuid: this.generateUuid()
    };

    paso.aprobadores = [...paso.aprobadores, nuevoAprobador];
  }

  eliminarAprobador(paso: PasoLiberacion, aprobador: AprobadorPaso): void {
    paso.aprobadores = paso.aprobadores.filter(a => a.uuid !== aprobador.uuid);
  }

  onAprobadorChange(aprobador: AprobadorPaso): void {
    const usuario = this.usuarios.find(u => u.id === aprobador.idUsuario);
    aprobador.nombreUsuario = usuario ? usuario.nombre : '';
  }

  // ============ VALIDACIONES ============
  validateData(): boolean {
    let isValid = true;

    for (const objeto of this.objetosLiberacion) {
      if (!objeto.codigo?.trim() || !objeto.nombre?.trim()) {
        isValid = false;
        break;
      }

      for (const regla of objeto.reglas) {
        if (regla.operador === OperadorRegla.ENTRE) {
          if (!regla.montoMin || !regla.montoMax || regla.montoMin >= regla.montoMax) {
            isValid = false;
            break;
          }
        } else if (regla.operador === OperadorRegla.MAYOR_QUE ||
                   regla.operador === OperadorRegla.MENOR_QUE ||
                   regla.operador === OperadorRegla.MAYOR ||
                   regla.operador === OperadorRegla.MENOR_IGUAL) {
          if (!regla.montoMin) {
            isValid = false;
            break;
          }
        }

        for (const paso of regla.pasos) {
          if (paso.aprobadores.length === 0) {
            isValid = false;
            break;
          }

          for (const aprobador of paso.aprobadores) {
            if (!aprobador.idUsuario) {
              isValid = false;
              break;
            }
          }
        }
      }
    }

    return isValid;
  }

  // ============ GUARDADO ============
  guardarConfiguracion(): void {
    this.showValidationErrors = true;

    if (!this.validateData()) {
      this.showError('Por favor complete todos los campos requeridos');
      return;
    }

    this.setLoading(true);

    const payload = this.transformDataForSave();

    this.rgService.guardarConfiguracionLiberacion(payload).pipe(
      takeUntil(this.destroy$),
      finalize(() => this.setLoading(false)),
      catchError(error => {
        this.showError('Error al guardar la configuración');
        console.error(error);
        return EMPTY;
      })
    ).subscribe({
      next: (response: any) => {
        if (response?.success) {
          this.showSuccess('Configuración guardada correctamente');
          this.showValidationErrors = false;
          this.loadObjetosLiberacion();
        } else {
          this.showError('Error al guardar la configuración');
        }
      }
    });
  }

  // ============ UTILIDADES ============
  private transformObjetosData(data: any[]): ObjetoLiberacionForm[] {
    return data.map(obj => ({
      ...obj,
      reglas: obj.reglas?.map((regla: any) => ({
        ...regla,
        pasos: regla.pasos?.map((paso: any) => ({
          ...paso,
          aprobadores: paso.aprobadores?.map((aprobador: any) => ({
            ...aprobador,
            nombreUsuario: this.usuarios.find(u => u.id === aprobador.idUsuario)?.nombre || '',
            uuid: this.generateUuid()
          })) || [],
          expanded: false,
          uuid: this.generateUuid()
        })) || [],
        expanded: false,
        uuid: this.generateUuid()
      })) || [],
      expanded: false,
      uuid: this.generateUuid()
    }));
  }

  private transformDataForSave(): any {
    return this.objetosLiberacion.map(objeto => ({
      id: objeto.id,
      codigo: objeto.codigo,
      nombre: objeto.nombre,
      moneda: objeto.moneda,
      sociedad: objeto.sociedad,
      tipoCotizacion: objeto.tipoCotizacion,
      excluirAprobadoresPrevios: objeto.excluirAprobadoresPrevios,
      reglas: objeto.reglas.map(regla => ({
        id: regla.id,
        operador: regla.operador,
        montoMin: regla.montoMin,
        montoMax: regla.montoMax,
        prioridad: regla.prioridad,
        activa: regla.activa,
        pasos: regla.pasos.map(paso => ({
          id: paso.id,
          numeroPaso: paso.numeroPaso,
          aprobadores: paso.aprobadores.map(aprobador => ({
            id: aprobador.id,
            idUsuario: aprobador.idUsuario
          }))
        }))
      }))
    }));
  }

  private reorderPrioridades(reglas: ReglaLiberacion[]): void {
    reglas.forEach((regla, index) => {
      regla.prioridad = index + 1;
    });
  }

  private reorderPasos(pasos: PasoLiberacion[]): void {
    pasos.forEach((paso, index) => {
      paso.numeroPaso = index + 1;
    });
  }

  private generateUuid(): number {
    return Math.floor(Math.random() * 1000000);
  }

  private setLoading(loading: boolean): void {
    this.loading = loading;
    this.loadingChange.emit(loading);
  }

  private showSuccess(message: string): void {
    this.message.success(message);
  }

  private showError(message: string): void {
    this.message.error(message);
  }

  // ============ TRACK BY FUNCTIONS ============
  trackByUuid(index: number, item: any): number {
    return item.uuid || index;
  }

  // ============ GETTERS PARA TEMPLATE ============
  getUsuarioNombre(idUsuario: number): string {
    const usuario = this.usuarios.find(u => u.id === idUsuario);
    return usuario ? usuario.nombre : '';
  }

  getSociedadNombre(codigoSociedad: string): string {
    const sociedad = this.sociedades.find(s => s.codigo === codigoSociedad);
    return sociedad ? sociedad.nombre : '';
  }

  getOperadorLabel(operador: OperadorRegla): string {
    const op = this.operadoresRegla.find(o => o.value === operador);
    return op ? op.label : operador;
  }

  // Validaciones específicas para el template
  isReglaValid(regla: ReglaLiberacion): boolean {
    if (regla.operador === OperadorRegla.ENTRE) {
      return !!(regla.montoMin && regla.montoMax && regla.montoMin < regla.montoMax);
    }
    if (regla.operador === OperadorRegla.MAYOR_QUE ||
        regla.operador === OperadorRegla.MENOR_QUE ||
        regla.operador === OperadorRegla.MAYOR ||
        regla.operador === OperadorRegla.MENOR_IGUAL) {
      return !!regla.montoMin;
    }
    return true;
  }

  isPasoValid(paso: PasoLiberacion): boolean {
    return paso.aprobadores.length > 0 && paso.aprobadores.every(a => a.idUsuario > 0);
  }

  isObjetoValid(objeto: ObjetoLiberacionForm): boolean {
    return !!(objeto.codigo?.trim() && objeto.nombre?.trim() &&
             objeto.reglas.every(r => this.isReglaValid(r) &&
             r.pasos.every(p => this.isPasoValid(p))));
  }

  // Métodos para estadísticas del footer
  getTotalReglas(): number {
    return this.objetosLiberacion.reduce((total, objeto) => total + objeto.reglas.length, 0);
  }

  getTotalPasos(): number {
    return this.objetosLiberacion.reduce((total, objeto) =>
      total + objeto.reglas.reduce((pasos, regla) => pasos + regla.pasos.length, 0), 0);
  }
}
