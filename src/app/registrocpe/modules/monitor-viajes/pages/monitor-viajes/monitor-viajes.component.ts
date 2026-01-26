import { Component, signal, WritableSignal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { tituloMonitorViaje } from '../../shared/constantes/titulo-monitor-viaje';
import { DecimalPipe } from '@angular/common';
import { NgxPaginationModule } from "ngx-pagination";
import { PropertiesTituloPagina, TituloPaginaComponent } from '@root/registrocpe/shared/components/titulo-pagina/titulo-pagina.component';
import { MonitorViajesService } from '../../service/monitor-viajes.service';
import { MonitorViajesModel } from '../../models/MonitorViajesModel';
import { LoadingService } from '@root/main/shared/services/loading/loading.service';
import { MonitorViajesDetalleComponent } from "../../components/monitor-viajes-detalle/monitor-viajes-detalle.component";
import {
  DetalleMonitorContabilizacionComponent,
} from "@root/registrocpe/modules/monitor-viajes/components/detalle-monitor-contabilizacion/detalle-monitor-contabilizacion.component";
import { DetalleContabilizacionModel } from "@root/registrocpe/modules/monitor-viajes/models/ContabilizacionMasivaModel";
import { FormsModule } from '@angular/forms';
import { DropdownModule } from 'primeng/dropdown';
import { CalendarModule } from 'primeng/calendar';
import { InputNumberModule } from 'primeng/inputnumber';
import { DetalleCajaChicaComponent } from '../../components/detalle-caja-chica/detalle-caja-chica.component';

export interface EREStatus {
  autorizador: { icon: string; text: string; showText: boolean };
  nroSolicitud: { icon: string; text: string; showText: boolean };
  rendicion: { icon: string; text: string; showText: boolean };
  contabilizado: { icon: string; text: string; showText: boolean };
}

@Component({
  selector: 'app-monitor-viajes',
  standalone: true,
  imports: [
    CommonModule,
    TituloPaginaComponent,
    DecimalPipe,
    NgxPaginationModule,
    MonitorViajesDetalleComponent,
    DetalleMonitorContabilizacionComponent,
    FormsModule,
    DropdownModule,
    DetalleCajaChicaComponent,
    CalendarModule,
    InputNumberModule
  ],
  templateUrl: './monitor-viajes.component.html',
  providers: [MonitorViajesService],
  styleUrl: './monitor-viajes.component.css',
})
export class MonitorViajesComponent implements OnInit {

  protected readonly titulo: PropertiesTituloPagina = tituloMonitorViaje;
  currentPage: number = 1;
  sizeLimit: number = 10;
  data: WritableSignal<MonitorViajesModel[]> = signal([]);

  esCajaChica: boolean = false;

  IDs: any[] = [];
  IDsOriginales: any[] = [];
  sociedades: any[] = [];
  tipos: any[] = [
    { label: 'Todos', value: null },
    { label: 'ERE - Entregas a Rendir', value: 'ERE - Entregas a Rendir' },
    { label: 'REE - Reembolso', value: 'REE - Reembolso' },
    { label: 'CCH - Caja Chica', value: 'CCH - Caja Chica' }
  ];
  solicitantes: any[] = [];
  estados: any[] = [
    { label: 'Todos', value: null },
    { label: 'Aprobado', value: 'APROBADO' },
    { label: 'Rechazado', value: 'RECHAZADO' },
    { label: 'Pendiente de Aprobación', value: 'PENDIENTE DE APROBACIÓN' },
    { label: 'Pendiente de Liquidación', value: 'PENDIENTE DE LIQUIDACIÓN' },
    { label: 'Liquidado', value: 'LIQUIDADO' }
  ];

  private tipoMap: { [key: string]: string } = {
    'ERE - Entregas a Rendir': 'ENTREGAS A RENDIR',
    'REE - Reembolso': 'REEMBOLSO',
    'CCH - Caja Chica': 'CAJA CHICA'
  };

  filtroSociedad: string | null = null;
  filtroTipo: string | null = null;
  filtroID: string | null = null;
  filtroFechaDesde: Date | null = null;
  filtroFechaHasta: Date | null = null;
  filtroSolicitante: string | null = null;
  filtroEstado: string | null = null;

  datosIniciales: boolean = true;

  apiResponse!: DetalleContabilizacionModel;

  comprobantesSignal: WritableSignal<number> = signal(0);

  comprobantesSeleccionados: Set<string> = new Set();
  todosSeleccionados: boolean = false;
  mostrarToolbarMasivo: boolean = false;

  fechaDesdeErrorMessage: string | null = null;
  fechaHastaErrorMessage: string | null = null;

  constructor(
    private monitorViajesService: MonitorViajesService,
    private loadingService: LoadingService
  ) { }

  ngOnInit(): void {
    this.cargarOpcionesFiltros();
  }

  cargarOpcionesFiltros() {
    this.loadingService.show();
    this.monitorViajesService.getOpcionesFiltros().subscribe({
      next: (value) => {
        console.log("Opciones de filtros recibidas:", value);

        this.IDsOriginales = [
          { label: 'Todos', value: null },
          ...(value.ids || []).map((id: string) => ({ label: id, value: id }))
        ];

        this.IDs = [...this.IDsOriginales];

        this.sociedades = [
          { label: 'Todos', value: null },
          ...(value.sociedades || []).map((soc: any) => ({
            label: `${soc.sociedad} - ${soc.description}`,
            value: soc.sociedad
          }))
        ];

        this.solicitantes = [
          { label: 'Todos', value: null },
          ...(value.solicitantes || [])
            .filter((sol: any) => sol.codigo && sol.codigo.trim() !== '')
            .map((sol: any) => ({
              label: sol.nombre && sol.nombre.trim() !== '' ? `${sol.codigo} - ${sol.nombre}` : sol.codigo,
              value: sol.nombre || sol.codigo
            }))
        ];

        console.log('Solicitantes cargados:', this.solicitantes);

        this.loadingService.hide();
      },
      error: (error) => {
        console.error('Error al cargar opciones de filtros:', error);
        this.loadingService.hide();
      }
    });
  }

  onTipoChange(): void {
    console.log('Tipo cambiado:', this.filtroTipo);

    this.data.set([]);
    this.datosIniciales = true;
    this.currentPage = 1;

    this.filtroID = null;
    this.filtroEstado = null;
    this.filtroSolicitante = null;
    this.filtroFechaDesde = null;
    this.filtroFechaHasta = null;

    this.fechaDesdeErrorMessage = null;
    this.fechaHastaErrorMessage = null;

    this.limpiarSeleccion();

    this.esCajaChica = this.filtroTipo === 'CCH - Caja Chica';

    if (!this.filtroTipo) {
      this.IDs = [...this.IDsOriginales];
    } else {
      const inicialesTipo = this.filtroTipo.substring(0, 3);

      this.IDs = [
        { label: 'Todos', value: null },
        ...this.IDsOriginales
          .filter(id => id.value && id.value.toString().startsWith(inicialesTipo))
      ];

      console.log('IDs filtrados:', this.IDs.length - 1);
    }
  }

  aplicarFiltros(): void {
    if (!this.validarFechas()) {
      return;
    }

    console.log('Aplicando filtros en backend...');

    this.currentPage = 1;
    this.loadingService.show();
    this.datosIniciales = false;

    this.data.set([]);
    this.limpiarSeleccion();

    const filtros = {
      sociedad: this.filtroSociedad || null,
      tipo: this.obtenerTipoParaBackend(),
      id: this.filtroID || null,
      fechaDesde: this.filtroFechaDesde ? this.formatearFecha(this.filtroFechaDesde) : null,
      fechaHasta: this.filtroFechaHasta ? this.formatearFecha(this.filtroFechaHasta) : null,
      solicitante: this.filtroSolicitante || null,
      estado: this.filtroEstado || null
    };

    console.log('Filtros enviados al backend:', filtros);

    if (this.esCajaChica) {
      this.monitorViajesService.getCajasChicas(filtros).subscribe({
        next: (response) => {
          console.log('Datos de Caja Chica recibidos:', response.data.length);

          const datosMapados: MonitorViajesModel[] = response.data.map(encabezado => ({
            sociedad: encabezado.sociedad,
            solicitante: encabezado.nombre,
            id: encabezado.numero_liquidacion,
            fecha_solicitud: '',
            motivo: '',
            moneda: encabezado.moneda,
            importe: encabezado.fondo,
            solicitante_id: encabezado.codigo_acreedor,
            area: '',
            autorizacion: { autorizado: false, nro_doc: null },
            anticipo: { autorizado: false, nro_doc: null },
            nro_doc_anticipo: null,
            rendicion: encabezado.rendicion !== '',
            aprobacion_gastos: { aprobado: false, nro_doc: null },
            liquidacion: encabezado.liquidacion !== '',
            open: false,
            id_archivo: '',
            contabilizado: false,
            tipo: 'CAJA CHICA',
            cajaChicaEncabezado: encabezado
          }));

          this.data.set(this.ordenarPorIdDescendente(datosMapados));
          this.loadingService.hide();
        },
        error: (error) => {
          console.error('Error al cargar Caja Chica:', error);
          this.data.set([]);
          this.loadingService.hide();
          alert('Error al cargar los datos de Caja Chica.');
        }
      });
    } else {
      this.monitorViajesService.getMonitorViajes(filtros).subscribe({
        next: (value) => {
          console.log('Datos filtrados recibidos del backend:', value.data.length);
          this.data.set(this.ordenarPorIdDescendente(value.data));
          this.loadingService.hide();
        },
        error: (error) => {
          console.error('Error al aplicar filtros:', error);
          this.data.set([]);
          this.loadingService.hide();
          alert('Error al cargar los datos. Por favor intente nuevamente.');
        }
      });
    }
  }

  limpiarFiltros(): void {
    this.filtroSociedad = null;
    this.filtroTipo = null;
    this.filtroID = null;
    this.filtroFechaDesde = null;
    this.filtroFechaHasta = null;
    this.filtroSolicitante = null;
    this.filtroEstado = null;
    this.currentPage = 1;

    this.fechaDesdeErrorMessage = null;
    this.fechaHastaErrorMessage = null;

    this.esCajaChica = false;
    this.data.set([]);
    this.datosIniciales = true;
    this.IDs = [...this.IDsOriginales];
  }

  private obtenerTipoParaBackend(): string | null {
    if (!this.filtroTipo) {
      return null;
    }
    let newVar = this.tipoMap[this.filtroTipo] || null;
    console.log(newVar)

    return newVar == "ENTREGAS A RENDIR" ? "ANTICIPO" : newVar;
  }

  private formatearFecha(fecha: Date): string {
    const year = fecha.getFullYear();
    const month = String(fecha.getMonth() + 1).padStart(2, '0');
    const day = String(fecha.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  togleRow(item: MonitorViajesModel): void {
    let oldstatus = item.open;

    this.data().forEach(value => {
      value.open = false;
    })
    item.open = !oldstatus;
  }

  descargarPDF(item: MonitorViajesModel): void {
    if (item.id_archivo && item.liquidacion) {
      try {
        const link = document.createElement('a');
        link.href = `data:application/pdf;base64,${item.id_archivo}`;
        link.download = `liquidacion_${item.id}.pdf`;
        link.style.display = 'none';

        document.body.appendChild(link);
        link.click();

        document.body.removeChild(link);
      } catch (error) {
        console.error('Error al descargar el PDF:', error);
        alert('Error al descargar el archivo PDF');
      }
    } else {
      alert('No hay archivo PDF disponible para descargar');
    }
  }

  toggleSeleccionMasiva(): void {
    this.todosSeleccionados = !this.todosSeleccionados;

    if (this.todosSeleccionados) {
      this.data().forEach(item => {
        if (item.liquidacion) {
          this.comprobantesSeleccionados.add(item.id);
        }
      });
    } else {
      this.comprobantesSeleccionados.clear();
    }

    this.actualizarEstadoToolbar();
  }

  limpiarSeleccion(): void {
    this.comprobantesSeleccionados.clear();
    this.todosSeleccionados = false;
    this.actualizarEstadoToolbar();
  }

  private actualizarEstadoSeleccionMasiva(): void {
    const totalConLiquidacion = this.data().filter(item => item.liquidacion).length;
    this.todosSeleccionados = this.comprobantesSeleccionados.size === totalConLiquidacion && totalConLiquidacion > 0;
  }

  private actualizarEstadoToolbar(): void {
    this.mostrarToolbarMasivo = this.comprobantesSeleccionados.size > 0;
  }

  get contadorSeleccionados(): number {
    return this.comprobantesSeleccionados.size;
  }

  get contadorTotal(): number {
    return this.data().filter(item => item.liquidacion).length;
  }

  private validarFechas(): boolean {
    this.fechaDesdeErrorMessage = null;
    this.fechaHastaErrorMessage = null;

    let isValid = true;

    if (this.filtroFechaDesde && this.filtroFechaHasta) {
      if (this.filtroFechaDesde > this.filtroFechaHasta) {
        this.fechaDesdeErrorMessage = 'La fecha "Desde" no puede ser posterior a la fecha "Hasta"';
        this.fechaHastaErrorMessage = 'La fecha "Hasta" no puede ser anterior a la fecha "Desde"';
        isValid = false;
      }
    }

    if ((this.filtroFechaDesde && !this.filtroFechaHasta)) {
      this.fechaHastaErrorMessage = 'Debe ingresar también la fecha "Hasta"';
      isValid = false;
    }

    if ((!this.filtroFechaDesde && this.filtroFechaHasta)) {
      this.fechaDesdeErrorMessage = 'Debe ingresar también la fecha "Desde"';
      isValid = false;
    }

    return isValid;
  }

  /**
   * Determina el estado visual de la ERE (Entregas a Rendir) basado en los datos del item
   * @param item El item de tipo MonitorViajesModel
   * @returns EREStatus objeto con información de iconos y texto para cada campo
   */
  getEREStatus(item: MonitorViajesModel): EREStatus {
    // Verificar si es un item ERE (Entregas a Rendir)
    const isERE = item.tipo === 'ANTICIPO' || item.tipo === 'ENTREGAS A RENDIR';

    // Estado por defecto para items que NO son ERE
    if (!isERE) {
      return {
        autorizador: { icon: '', text: '', showText: false },
        nroSolicitud: { icon: '', text: '', showText: false },
        rendicion: { icon: '', text: '', showText: false },
        contabilizado: { icon: '', text: '', showText: false }
      };
    }

    // Obtener valores booleanos para determinar el estado
    const autorizadorAprobado = item.autorizacion?.autorizado || false;
    const anticipoAprobado = item.anticipo?.autorizado || false;
    const tieneRendicion = item.rendicion || false;
    const estaContabilizado = item.contabilizado || false;

    // Estado 1: RECHAZADO
    // Un registro se considera RECHAZADO cuando:
    // 1. Tiene autorizado=false Y tiene nro_doc (rechazo explícito con documento)
    // 2. Tiene autorizado=false Y NO tiene rendición ni contabilización (rechazo en estado inicial)
    const autorizadorRechazado = !autorizadorAprobado &&
      item.autorizacion?.nro_doc &&
      item.autorizacion.nro_doc.trim() !== '';
    const anticipoRechazado = !anticipoAprobado &&
      item.anticipo?.nro_doc &&
      item.anticipo.nro_doc.trim() !== '';

    // Detectar rechazo en estado inicial (sin documento pero tampoco tiene progreso)
    const rechazadoSinDocumento = !autorizadorAprobado &&
      !anticipoAprobado &&
      !tieneRendicion &&
      !estaContabilizado;

    // IMPORTANTE: Si está RECHAZADO, todos los campos muestran ⊖ (minus-circle)
    if (autorizadorRechazado || anticipoRechazado || rechazadoSinDocumento) {
      return {
        autorizador: {
          icon: 'fas fa-minus-circle',
          text: '',
          showText: false
        },
        nroSolicitud: {
          icon: 'fas fa-minus-circle',
          text: '',
          showText: false
        },
        rendicion: { icon: 'fas fa-minus-circle', text: '', showText: false },
        contabilizado: { icon: 'fas fa-minus-circle', text: '', showText: false }
      };
    }

    // Estado 2: CREADO / PENDIENTE DE APROBACIÓN
    // No tiene aprobaciones ni documentos aún
    if (!autorizadorAprobado && !anticipoAprobado && !tieneRendicion && !estaContabilizado) {
      return {
        autorizador: {
          icon: 'fas fa-hourglass-half',
          text: item.autorizacion?.nro_doc || '',
          showText: !!item.autorizacion?.nro_doc
        },
        nroSolicitud: {
          icon: 'fas fa-hourglass-half',
          text: item.anticipo?.nro_doc || '',
          showText: !!item.anticipo?.nro_doc
        },
        rendicion: { icon: 'fas fa-minus-circle', text: '', showText: false },
        contabilizado: { icon: 'fas fa-minus-circle', text: '', showText: false }
      };
    }

    // Estado 3: APROBADO (sin rendición)
    // Tiene autorizador y anticipo aprobados, pero NO tiene rendición
    if (autorizadorAprobado && anticipoAprobado && !tieneRendicion && !estaContabilizado) {
      return {
        autorizador: {
          icon: 'fas fa-check-circle',
          text: item.autorizacion?.nro_doc || '',
          showText: true
        },
        nroSolicitud: {
          icon: 'fas fa-check-circle',
          text: item.anticipo?.nro_doc || '',
          showText: true
        },
        rendicion: { icon: 'fas fa-minus-circle', text: '', showText: false },
        contabilizado: { icon: 'fas fa-minus-circle', text: '', showText: false }
      };
    }

    // Estado 4: PENDIENTE DE LIQUIDACIÓN
    // Tiene autorizador, anticipo y rendición, pero NO está contabilizado
    if (autorizadorAprobado && anticipoAprobado && tieneRendicion && !estaContabilizado) {
      return {
        autorizador: {
          icon: 'fas fa-check-circle',
          text: item.autorizacion?.nro_doc || '',
          showText: true
        },
        nroSolicitud: {
          icon: 'fas fa-check-circle',
          text: item.anticipo?.nro_doc || '',
          showText: true
        },
        rendicion: { icon: 'fas fa-check-circle', text: '', showText: false },
        contabilizado: {
          icon: 'fas fa-hourglass-half',
          text: '',
          showText: false
        }
      };
    }

    // Estado 5: LIQUIDADO
    // Tiene todo: autorizador, anticipo, rendición Y contabilizado
    if (autorizadorAprobado && anticipoAprobado && tieneRendicion && estaContabilizado) {
      return {
        autorizador: {
          icon: 'fas fa-check-circle',
          text: item.autorizacion?.nro_doc || '',
          showText: true
        },
        nroSolicitud: {
          icon: 'fas fa-check-circle',
          text: item.anticipo?.nro_doc || '',
          showText: true
        },
        rendicion: { icon: 'fas fa-check-circle', text: '', showText: false },
        contabilizado: {
          icon: 'fas fa-check-circle',
          text: item.aprobacion_gastos?.nro_doc || '',
          showText: !!item.aprobacion_gastos?.nro_doc
        }
      };
    }

    // Fallback: mostrar estado actual tal como está
    return {
      autorizador: {
        icon: item.autorizacion?.autorizado ? 'fas fa-check-circle' : 'fas fa-minus-circle',
        text: item.autorizacion?.nro_doc || '',
        showText: !!item.autorizacion?.nro_doc
      },
      nroSolicitud: {
        icon: item.anticipo?.autorizado ? 'fas fa-check-circle' : 'fas fa-minus-circle',
        text: item.anticipo?.nro_doc || '',
        showText: !!item.anticipo?.nro_doc
      },
      rendicion: {
        icon: item.rendicion ? 'fas fa-check-circle' : 'fas fa-minus-circle',
        text: '',
        showText: false
      },
      contabilizado: {
        icon: item.contabilizado ? 'fas fa-check-circle' : 'fas fa-hourglass-half',
        text: item.aprobacion_gastos?.nro_doc || '',
        showText: !!item.aprobacion_gastos?.nro_doc
      }
    };
  }

  /**
   * Ordena los datos por ID en orden descendente (de mayor a menor)
   */
  private ordenarPorIdDescendente(datos: MonitorViajesModel[]): MonitorViajesModel[] {
    return datos.sort((a, b) => {
      const idA = this.extraerNumeroDeId(a.id);
      const idB = this.extraerNumeroDeId(b.id);
      return idB - idA;
    });
  }

  /**
   * Extrae el número del ID (ej: "ERE-00123" -> 123, "CCH-00456" -> 456)
   */
  private extraerNumeroDeId(id: string): number {
    if (!id) return 0;
    const match = id.match(/(\d+)$/);
    return match ? parseInt(match[1], 10) : 0;
  }
}