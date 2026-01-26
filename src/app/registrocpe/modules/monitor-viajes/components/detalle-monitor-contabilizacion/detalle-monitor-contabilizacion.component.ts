import {AfterViewInit, Component, EventEmitter, Input, OnInit, Output} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {animate, style, transition, trigger} from '@angular/animations';
import {ScrollingModule} from '@angular/cdk/scrolling';
import {
  DetalleContabilizacionModel,
  DetallesDocumento
} from "@root/registrocpe/modules/monitor-viajes/models/ContabilizacionMasivaModel";
import {MonitorViajesService} from "@root/registrocpe/modules/monitor-viajes/service/monitor-viajes.service";
import moment from "moment";
import {LoadingService} from "@root/main/shared/services/loading/loading.service";

// Modelo simplificado - Una fila de la tabla contiene TODO
export interface FilaTablaContable {
  // Identificadores únicos
  id: number;
  numeroFila: number;

  // ========== DATOS DEL COMPROBANTE (Columnas de cabecera) ==========
  numeroDocumento: string;
  rucProveedor: string;
  tipoDocumento: string;
  nombreProveedor: string;
  fechaContabilizacion: string;
  tipoRetencion: string;
  indicadorRetencion: string;
  moneda: string;
  tipoCambio: number;
  claseDocumento: string;
  indicadorIvaCabecera: string;
  textoCabecera: string;
  importeTotal: number;
  importeImpuesto:number;
  fechaDocumento: string;
  validacionSunat: string | null; // Added SUNAT validation field

  // ========== DATOS DE LA POSICIÓN (Columnas de posición) ==========
  numeroPosicion: number;
  importePosicion: number;
  claveContabilizacion: string;
  cuentaMayor: string;
  centroCosto: string;
  orden: string;
  elementoPep: string;
  indicadorIvaPosicion: string;
  fechaBase: string;
  viaPago: string;
  no_gravada:string;
  indicadorIvaNoGravada:string;
}

// Datos de cabecera de la rendición (solo los campos compartidos)
export interface DatosRendicion {
  ercodigo: string;
  partner: string;
  sociedad: string;
  nrosol: string;
  fechaUltimaModificacion: Date;
}

export interface ConsultaConfiguracion {
  cuenta_mayor: DetalleConsultaConfiguracion[]
  clase_documento: DetalleConsultaConfiguracion[]
  via_pago: DetalleConsultaConfiguracion[]
  centro_costo: DetalleConsultaConfiguracion[]
  elemento_pep: DetalleConsultaConfiguracion[]
  orden: DetalleConsultaConfiguracion[]
  indicadores_iva: DetalleConsultaConfiguracion[]
  tipos_retencion: DetalleConsultaConfiguracion[]
  codigos_retencion: DetalleConsultaConfiguracion[]
  cuentas_bancarias : DetalleConsultaConfiguracion[]
}

export interface DetalleConsultaConfiguracion {
  label: string
  value: string
  tipo?: string
}

export interface EventoContabilizacion {
  tipo: 'validacion' | 'contabilizar' | 'cancelar';
  datosRendicion: DatosRendicion;
  filas: FilaTablaContable[];
  valido: boolean;
  payload?: DetalleContabilizacionModel;
  estadoContabilizado: boolean;
}

@Component({
  selector: 'app-detalle-monitor-contabilizacion',
  standalone: true,
  imports: [CommonModule, FormsModule, ScrollingModule],
  templateUrl: './detalle-monitor-contabilizacion.component.html',
  styleUrl: './detalle-monitor-contabilizacion.component.scss',
  providers: [MonitorViajesService],
  animations: [trigger('fadeInOut', [transition(':enter', [style({opacity: 0}), animate('300ms', style({opacity: 1}))]), transition(':leave', [animate('300ms', style({opacity: 0}))])])]
})
export class DetalleMonitorContabilizacionComponent implements OnInit, AfterViewInit {

  // Inputs del componente
  @Input() entregaId: string | number = '';
  @Input() modoCompacto: boolean = false;
  @Input() soloLectura: boolean = false;
  @Input() mostrarHeader: boolean = true;
  @Input() mostrarAcciones: boolean = true;
  @Input() heightParent: number = 100;

  ejercicio:string=moment(new Date()).format("YYYY")

  // Outputs
  @Output() eventoContabilizacion = new EventEmitter<EventoContabilizacion>();

  // Propiedades para búsqueda en selects
  searchableDropdowns: { [key: string]: { isOpen: boolean; searchText: string; filteredOptions: any[] } } = {};

  // Propiedades para modal de rechazo
  mostrarModalRechazo: boolean = false;
  motivoRechazo: string = '';
  comprobanteSeleccionado: FilaTablaContable | null = null;
  intentoRechazar: boolean = false;

  // Propiedad para Fecha Contabilización en Información General
  fechaContabilizacionGeneral: string = '';
  // Propiedad para almacenar el timestamp de la fecha de contabilización
  fechaContabilizacionTimestamp: number = 0;
  // Temporizador para debounce de actualizaciones de fecha
  private fechaContabilizacionDebounceTimer: any = null;

  // Modelo simplificado
  datosRendicion: DatosRendicion = {
    ercodigo: '',
    partner: '',
    sociedad: '',
    nrosol: '',
    fechaUltimaModificacion: new Date()
  };

  filasTabla: FilaTablaContable[] = [];

  configuracion!: ConsultaConfiguracion;
  detalleapi!: DetalleContabilizacionModel;

  // Estado
  formularioValido: boolean = false;
  estadoContabilizado: boolean = false;
  fechaUltimaModificacion: Date = new Date();

  // Propiedades para compatibilidad con el template (deprecadas, se eliminarán)
  get documento() {
    return {
      numeroDocumentoRef: this.datosRendicion.ercodigo,
      dni: this.datosRendicion.partner,
      sociedad: this.datosRendicion.sociedad,
      campoDocSAP: this.datosRendicion.nrosol,
      fechaContabilizacion: moment(new Date()).format("YYYY-MM-DD")
    };
  }

  // Getter para determinar si debe mostrar el campo Ejercicio
  get mostrarEjercicio(): boolean {
    return !!this.datosRendicion.nrosol && this.datosRendicion.nrosol.trim() !== '';
  }

  // Getter para verificar si hay al menos un registro con no_gravada > 0
  get tieneNoGravada(): boolean {
    return this.filasTabla.some(fila => {
      const noGravada = parseFloat(fila.no_gravada || '0');
      return noGravada > 0;
    });
  }

  constructor(private service: MonitorViajesService, private loading: LoadingService) {
    this.cargarDatos();
  }

  ngOnInit(): void {}
  ngAfterViewInit(): void {}

  private cargarDatos(): void {
    this.loading.show();

    this.service.cargarConfiguracion().subscribe(
      config => {
        this.configuracion = config.data;

        this.service.cargarDetalleContabilizacion(this.entregaId).subscribe(
          detalle => {
            this.detalleapi = detalle.data;
            if (this.detalleapi) {
              this.mapearDatosApi();
            }
            this.actualizarEstadoFormulario();
            this.loading.hide();
          },
          error => this.loading.hide()
        );
      },
      error => this.loading.hide()
    );
  }

  private mapearDatosApi(): void {
    if (!this.detalleapi) return;

    // Mapear datos de rendición
    this.datosRendicion = {
      ercodigo: this.detalleapi.header_rendicion.ercodigo,
      partner: this.detalleapi.header_rendicion.partner,
      sociedad: this.detalleapi.header_rendicion.sociedad,
      nrosol: this.detalleapi.header_rendicion.nrosol,
      fechaUltimaModificacion: new Date(),
    };

    // Mapear CADA fila de la tabla - una fila por cada combinación cabecera-posición
    let numeroFilaGlobal = 0;
    
    // Usar siempre la fecha actual de la máquina como valor inicial
    const fechaContabilizacionComun = moment(new Date()).format("YYYY-MM-DD");
    
    // Establecer la fecha común tanto para el campo general como para todas las filas
    this.fechaContabilizacionGeneral = fechaContabilizacionComun;
    // Establecer también el timestamp
    this.fechaContabilizacionTimestamp = moment(fechaContabilizacionComun, "YYYY-MM-DD").valueOf();
    
    this.filasTabla = this.detalleapi.cabeceras_documentos.flatMap(cabecera => {
      // Buscar posiciones asociadas a esta cabecera
      const posicionesAsociadas = this.detalleapi.detalles_documentos
        .filter(detalle =>
          detalle.ruc_proveedor === cabecera.ruc_proveedor &&
          detalle.tipo_documento === cabecera.tipo_documento &&
          detalle.serie_numero === cabecera.serie_numero
        );

      // Crear UNA FILA por cada posición
      return posicionesAsociadas.map((detalle, indexPosicion) => {
        numeroFilaGlobal++;

        return {
          // Identificadores
          id: cabecera.id,
          numeroFila: numeroFilaGlobal,

          // Datos de CABECERA (se repiten en cada fila del mismo comprobante)
          numeroDocumento: cabecera.serie_numero,
          rucProveedor: cabecera.ruc_proveedor,
          tipoDocumento: cabecera.tipo_documento,
          nombreProveedor: cabecera.nombre_proveedor,
          fechaContabilizacion: this.fechaContabilizacionGeneral, // Usar la fecha común
          tipoRetencion: '',
          indicadorRetencion: '',
          moneda: cabecera.moneda || 'PEN',
          tipoCambio: 0,
          claseDocumento: cabecera.clase_documento || 'SK',
          indicadorIvaCabecera: cabecera.indicador_iva || '',
          textoCabecera: cabecera.texto_cabecera || '',
          importeTotal: parseFloat(cabecera.importe_documento) || 0,
          importeImpuesto: parseFloat(cabecera.importe_impuesto) || 0,
          fechaDocumento:moment(cabecera.fecha_documento, "DD/MM/YYYY").format("YYYY-MM-DD"),
          validacionSunat: cabecera.validacion_sunat || null, // Added SUNAT validation field

          // Datos de POSICIÓN (específicos de esta fila)
          numeroPosicion: indexPosicion + 1,
          importePosicion: parseFloat(detalle.importe_moneda_doc) || 0,
          claveContabilizacion: detalle.clave_contabilizacion || '40',
          cuentaMayor: detalle.cuenta_contable || '',
          centroCosto: detalle.centro_costo || '',
          orden: detalle.numero_orden || '',
          elementoPep: detalle.elemento_pep || '',
          indicadorIvaPosicion: detalle.indicador_iva || '',
          fechaBase: moment(new Date()).format("YYYY-MM-DD"),
          viaPago: cabecera.via_pago || 'T',
          no_gravada: detalle.no_gravada || '',
          indicadorIvaNoGravada: detalle.indicador_iva_no_gravada || ''
        } as FilaTablaContable;
      });
    });
    
    // Asegurar que todas las filas usen la misma fecha de contabilización
    this.filasTabla.forEach(fila => {
      fila.fechaContabilizacion = this.fechaContabilizacionGeneral;
    });

    this.estadoContabilizado = this.detalleapi.contabilizar || false;
  }

  actualizarEstadoFormulario(): void {
    this.formularioValido = this.validarFormulario();
    this.fechaUltimaModificacion = new Date();
    this.datosRendicion.fechaUltimaModificacion = new Date();

    this.eventoContabilizacion.emit({
      tipo: 'validacion',
      datosRendicion: this.datosRendicion,
      filas: this.filasTabla,
      valido: this.formularioValido,
      payload: this.detalleapi,
      estadoContabilizado: this.estadoContabilizado
    });
  }

  private validarFormulario(): boolean {
    // Validar cabecera
    if (!this.datosRendicion.ercodigo || !this.datosRendicion.partner || !this.datosRendicion.sociedad) {
      return false;
    }

    // Validar filas de la tabla
    if (this.filasTabla.length === 0) return false;

    // Usar un bucle for para mejor rendimiento en lugar de every
    for (const fila of this.filasTabla) {
      if (!fila.fechaContabilizacion ||
          !fila.moneda ||
          !fila.claseDocumento ||
          !fila.textoCabecera ||
          fila.importePosicion <= 0 ||
          !fila.fechaBase) {
        return false;
      }
    }
    
    return true;
  }

  contabilizarDocumento(): void {
    if (!this.formularioValido) {
      alert('El formulario no está completo. Por favor, complete todos los campos obligatorios.');
      return;
    }

    // PASO 1: Agrupar filas por comprobante para actualizar cabeceras
    const comprobantesUnicos = new Map<number, FilaTablaContable>();
    for (const fila of this.filasTabla) {
      if (!comprobantesUnicos.has(fila.id)) {
        comprobantesUnicos.set(fila.id, fila);
      }
    }

    // PASO 2: Actualizar cabeceras_documentos con los datos de la UI
    comprobantesUnicos.forEach(fila => {
      const cabecera = this.detalleapi.cabeceras_documentos.find(
        c => c.id==fila.id
      );

      if (cabecera) {
        cabecera.fecha_contabilizacion = moment(fila.fechaContabilizacion, "YYYY-MM-DD").format("YYYYMMDD");
        cabecera.clase_documento = fila.claseDocumento;
        cabecera.moneda = fila.moneda;
        cabecera.ruc_proveedor= fila.rucProveedor;
        cabecera.serie_numero= fila.numeroDocumento;
        cabecera.tipo_documento= fila.tipoDocumento;
        cabecera.texto_cabecera = fila.textoCabecera;
        cabecera.texto_posicion = fila.textoCabecera;
        cabecera.tipo_retencion=fila.tipoRetencion
        cabecera.codigo_retencion=fila.indicadorRetencion
        cabecera.fecha_base=moment(fila.fechaBase, "YYYY-MM-DD").format("YYYYMMDD");
        cabecera.indicador_iva = fila.indicadorIvaCabecera;
        cabecera.via_pago = fila.viaPago
        cabecera.fecha_documento = moment(cabecera.fecha_documento, "DD/MM/YYYY xsA").format("YYYYMMDD");
        cabecera.fecha_conversion = '';
      }
    });

    // PASO 3: Convertir todas las filas a detalles_documentos
    const detallesDocumentos: DetallesDocumento[] = [];
    for (const fila of this.filasTabla) {
      detallesDocumentos.push({
        ruc_proveedor: fila.rucProveedor,
        tipo_documento: fila.tipoDocumento,
        serie_numero: fila.numeroDocumento,
        centro_costo: fila.centroCosto,
        clave_contabilizacion: fila.claveContabilizacion,
        cuenta_contable: fila.cuentaMayor,
        elemento_pep: fila.elementoPep,
        importe_base: fila.importePosicion.toString(),
        importe_moneda_doc: fila.importePosicion.toString(),
        numero_orden: fila.orden,
        indicador_iva: fila.indicadorIvaPosicion,
        indicador_iva_no_gravada: fila.indicadorIvaNoGravada,
        no_gravada: fila.no_gravada
      });
    }
    this.detalleapi.detalles_documentos = detallesDocumentos;

    const posicionesNoGravada: DetallesDocumento[] = [];

    for (const value of this.detalleapi.detalles_documentos) {
      if (parseFloat(value.no_gravada) > 0) {
        const itemCopia: DetallesDocumento = { ...value };
        itemCopia.indicador_iva = value.indicador_iva_no_gravada;
        itemCopia.importe_moneda_doc = value.no_gravada;
        itemCopia.importe_base = "";
        posicionesNoGravada.push(itemCopia);
      }
    }
    
    // Usar push con spread operator para mejor rendimiento
    for (const item of posicionesNoGravada) {
      this.detalleapi.detalles_documentos.push(item);
    }

    console.log(this.detalleapi)

    this.loading.show()
    this.service.contabilizarGastos(this.detalleapi).subscribe(value => {
      if(value.success){
        this.estadoContabilizado = true;
        this.actualizarEstadoFormulario();
        this.eventoContabilizacion.emit({
          tipo: 'contabilizar',
          datosRendicion: this.datosRendicion,
          filas: this.filasTabla,
          valido: this.formularioValido,
          payload: this.detalleapi,
          estadoContabilizado: this.estadoContabilizado
        });
        this.loading.hide()
      }else {
        alert(value.message);
        this.loading.hide()
      }
    },error => {
      alert(error)
      this.loading.hide()
    },() => {
      this.loading.hide()
    })
  }

  validarImporteFila(filaIndex: number): void {
    const fila = this.filasTabla[filaIndex];
    if (fila && fila.importePosicion < 0) {
      fila.importePosicion = 0;
      alert('El importe no puede ser negativo.');
    }
    this.actualizarEstadoFormulario();
  }

  // Método para actualizar la fecha de contabilización en todos los comprobantes
  // cuando cambia el valor general
  onFechaContabilizacionGeneralChange(): void {
    // Implementar debounce para evitar llamadas excesivas
    if (this.fechaContabilizacionDebounceTimer) {
      clearTimeout(this.fechaContabilizacionDebounceTimer);
    }
    
    this.fechaContabilizacionDebounceTimer = setTimeout(() => {
      // Actualizar el timestamp
      this.fechaContabilizacionTimestamp = moment(this.fechaContabilizacionGeneral, "YYYY-MM-DD").valueOf();
      
      // Actualizar todas las filas con la nueva fecha en una sola iteración
      let needToUpdate = false;
      const fechaGeneral = this.fechaContabilizacionGeneral;
      
      for (const fila of this.filasTabla) {
        if (fila.fechaContabilizacion !== fechaGeneral) {
          fila.fechaContabilizacion = fechaGeneral;
          needToUpdate = true;
        }
      }
      
      // También actualizar el detalleapi con la nueva fecha
      if (this.detalleapi && this.detalleapi.cabeceras_documentos) {
        const fechaFormatoAPI = moment(fechaGeneral, "YYYY-MM-DD").format("YYYYMMDD");
        for (const cabecera of this.detalleapi.cabeceras_documentos) {
          if (cabecera.fecha_contabilizacion !== fechaFormatoAPI) {
            cabecera.fecha_contabilizacion = fechaFormatoAPI;
            needToUpdate = true;
          }
        }
      }
      
      // Solo actualizar el estado si hubo cambios
      if (needToUpdate) {
        this.actualizarEstadoFormulario();
      }
      
      this.fechaContabilizacionDebounceTimer = null;
    }, 300); // 300ms de debounce
  }
  
  // Método para asegurar que todas las fechas de contabilización estén sincronizadas
  ensureFechaContabilizacionSync(): void {
    // Si alguna fila tiene una fecha diferente, sincronizar con la fecha general
    let needSync = false;
    const fechaGeneral = this.fechaContabilizacionGeneral;
    
    // Verificar si hay alguna fila que necesita sincronización
    for (const fila of this.filasTabla) {
      if (fila.fechaContabilizacion !== fechaGeneral) {
        needSync = true;
        break;
      }
    }
    
    if (needSync) {
      // Sincronizar todas las filas
      for (const fila of this.filasTabla) {
        fila.fechaContabilizacion = fechaGeneral;
      }
      
      // También actualizar el detalleapi con la nueva fecha
      if (this.detalleapi && this.detalleapi.cabeceras_documentos) {
        const fechaFormatoAPI = moment(fechaGeneral, "YYYY-MM-DD").format("YYYYMMDD");
        for (const cabecera of this.detalleapi.cabeceras_documentos) {
          cabecera.fecha_contabilizacion = fechaFormatoAPI;
        }
      }
      
      this.actualizarEstadoFormulario();
    }
  }
  
  // Método para manejar cambios en las fechas de contabilización individuales
  onFechaContabilizacionChange(fila: FilaTablaContable): void {
    // Implementar debounce para evitar llamadas excesivas
    if (this.fechaContabilizacionDebounceTimer) {
      clearTimeout(this.fechaContabilizacionDebounceTimer);
    }
    
    this.fechaContabilizacionDebounceTimer = setTimeout(() => {
      // Cuando se cambia una fecha individual, actualizar la fecha general y todas las demás
      const nuevaFecha = fila.fechaContabilizacion;
      this.fechaContabilizacionGeneral = nuevaFecha;
      this.fechaContabilizacionTimestamp = moment(nuevaFecha, "YYYY-MM-DD").valueOf();
      
      // Sincronizar todas las filas en una sola iteración
      let needToUpdate = false;
      
      for (const f of this.filasTabla) {
        if (f.fechaContabilizacion !== nuevaFecha) {
          f.fechaContabilizacion = nuevaFecha;
          needToUpdate = true;
        }
      }
      
      // También actualizar el detalleapi con la nueva fecha
      if (this.detalleapi && this.detalleapi.cabeceras_documentos) {
        const fechaFormatoAPI = moment(nuevaFecha, "YYYY-MM-DD").format("YYYYMMDD");
        for (const cabecera of this.detalleapi.cabeceras_documentos) {
          if (cabecera.fecha_contabilizacion !== fechaFormatoAPI) {
            cabecera.fecha_contabilizacion = fechaFormatoAPI;
            needToUpdate = true;
          }
        }
      }
      
      // Solo actualizar el estado si hubo cambios
      if (needToUpdate) {
        this.actualizarEstadoFormulario();
      }
      
      this.fechaContabilizacionDebounceTimer = null;
    }, 300); // 300ms de debounce
  }

  // Métodos para búsqueda en selects
  initSearchableDropdown(dropdownId: string, options: any[]): void {
    if (!this.searchableDropdowns[dropdownId]) {
      this.searchableDropdowns[dropdownId] = {
        isOpen: false,
        searchText: '',
        filteredOptions: [...options]
      };
    }
  }

  toggleDropdown(dropdownId: string, options: any[]): void {
    this.initSearchableDropdown(dropdownId, options);
    this.searchableDropdowns[dropdownId].isOpen = !this.searchableDropdowns[dropdownId].isOpen;

    // Cerrar otros dropdowns
    Object.keys(this.searchableDropdowns).forEach(key => {
      if (key !== dropdownId) {
        this.searchableDropdowns[key].isOpen = false;
      }
    });

    if (this.searchableDropdowns[dropdownId].isOpen) {
      this.searchableDropdowns[dropdownId].searchText = '';
      this.searchableDropdowns[dropdownId].filteredOptions = [...options];

      // Calcular posición del dropdown en el próximo ciclo
      setTimeout(() => {
        this.positionDropdown(dropdownId);
      }, 0);
    }
  }

  private positionDropdown(dropdownId: string): void {
    const button = document.querySelector(`[data-dropdown-id="${dropdownId}"]`) as HTMLElement;
    const dropdown = document.querySelector(`[data-dropdown-content="${dropdownId}"]`) as HTMLElement;

    if (button && dropdown) {
      const rect = button.getBoundingClientRect();
      dropdown.style.top = `${rect.bottom + 2}px`;
      dropdown.style.left = `${rect.left}px`;
      dropdown.style.width = `${Math.max(rect.width, 250)}px`;
    }
  }

  filterOptions(dropdownId: string, options: any[]): void {
    const searchText = this.searchableDropdowns[dropdownId].searchText.toLowerCase();
    this.searchableDropdowns[dropdownId].filteredOptions = options.filter(option =>
      option.value.toLowerCase().includes(searchText) ||
      option.label.toLowerCase().includes(searchText)
    );
  }

  selectOption(dropdownId: string, value: string, model: any, property: string): void {
    model[property] = value;

    // Sincronizar indicadorIvaCabecera con indicadorIvaPosicion
    if (property === 'indicadorIvaCabecera') {
      // Buscar todas las filas del mismo documento para sincronizar el indicadorIvaPosicion
      const rucProveedor = model.rucProveedor;
      const numeroDocumento = model.numeroDocumento;

      // Actualizar indicadorIvaPosicion en todas las filas del mismo documento
      let needToUpdate = false;
      for (const fila of this.filasTabla) {
        if (fila.rucProveedor === rucProveedor && fila.numeroDocumento === numeroDocumento) {
          if (fila.indicadorIvaPosicion !== value) {
            fila.indicadorIvaPosicion = value;
            needToUpdate = true;
          }
        }
      }
      
      // Solo actualizar el estado si hubo cambios
      if (needToUpdate) {
        this.actualizarEstadoFormulario();
      }
    } else {
      this.actualizarEstadoFormulario();
    }

    this.searchableDropdowns[dropdownId].isOpen = false;
  }

  closeAllDropdowns(): void {
    Object.keys(this.searchableDropdowns).forEach(key => {
      this.searchableDropdowns[key].isOpen = false;
    });
  }

  getDisplayText(value: string, options: any[]): string {
    const option = options.find(opt => opt.value === value);
    return option ? `${option.value} - ${option.label}` : value || '--';
  }

  isDropdownOpen(dropdownId: string): boolean {
    return this.searchableDropdowns[dropdownId]?.isOpen || false;
  }

  getFilteredOptions(dropdownId: string): any[] {
    return this.searchableDropdowns[dropdownId]?.filteredOptions || [];
  }

  // Método auxiliar para obtener opciones filtradas de indicador de retención
  getCodigosRetencionFiltrados(fila: FilaTablaContable): DetalleConsultaConfiguracion[] {
    if (!fila.tipoRetencion) {
      return this.configuracion.codigos_retencion;
    }
    
    // Usar un bucle for para mejor rendimiento en lugar de filter
    const result: DetalleConsultaConfiguracion[] = [];
    for (const item of this.configuracion.codigos_retencion) {
      if (item.tipo === fila.tipoRetencion) {
        result.push(item);
      }
    }
    return result;
  }

  abrirPestana(fila: FilaTablaContable) {
    // Usar un bucle for para mejor rendimiento en lugar de filter + forEach
    const rucProveedor = fila.rucProveedor;
    const numeroDocumento = fila.numeroDocumento;
    
    for (const urlData of this.detalleapi.data_urls) {
      if (urlData.ruc_proveedor === rucProveedor && urlData.serie_numero === numeroDocumento) {
        const url = urlData.url;
        window.open(url, '_blank');
      }
    }
  }

  abrirPestanaDevolucion(url: string) {
    window.open(url, '_blank');
  }

  // Métodos para el modal de rechazo
  abrirModalRechazo(fila: FilaTablaContable): void {
    this.comprobanteSeleccionado = fila;
    this.motivoRechazo = '';
    this.intentoRechazar = false;
    this.mostrarModalRechazo = true;
  }

  cerrarModalRechazo(): void {
    this.mostrarModalRechazo = false;
    this.comprobanteSeleccionado = null;
    this.motivoRechazo = '';
    this.intentoRechazar = false;
  }

  confirmarRechazo(): void {
    this.intentoRechazar = true;

    if (!this.motivoRechazo || this.motivoRechazo.trim() === '') {
      alert('Por favor, escriba el motivo del rechazo.');
      return;
    }

    if (!this.comprobanteSeleccionado) {
      alert('No se ha seleccionado ningún comprobante.');
      return;
    }

    // Preparar datos para enviar al servicio
    const payload = {
      id: this.comprobanteSeleccionado.id,
      rucProveedor: this.comprobanteSeleccionado.rucProveedor,
      tipoDocumento: this.comprobanteSeleccionado.tipoDocumento,
      numeroDocumento: this.comprobanteSeleccionado.numeroDocumento,
      motivo: this.motivoRechazo.trim(),
      entregaId: this.entregaId
    };

    console.log('Payload de rechazo:', payload);


    this.loading.show();
    this.service.rechazarComprobante(payload).subscribe(
      response => {
        this.loading.hide();
        if (response.success) {
          alert('El comprobante ha sido rechazado exitosamente.');
          this.cerrarModalRechazo();
          // Recargar datos para actualizar la vista
          this.cargarDatos();
        } else {
          alert(response.message || 'Error al rechazar el comprobante.');
        }
      },
      error => {
        this.loading.hide();
        alert('Error al rechazar el comprobante: ' + (error.message || 'Error desconocido'));
      }
    );
  }
}
