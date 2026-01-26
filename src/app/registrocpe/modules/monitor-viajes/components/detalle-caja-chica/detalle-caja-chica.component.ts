import {Component, Input, OnInit, OnChanges, SimpleChanges, Output, EventEmitter} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MonitorViajesService } from '../../service/monitor-viajes.service';
import {
  TablaDetalle,
  CabeceraCajaChica,
  DetalleItem,
  DetalleCajaChica,
  DetallePosicion, Cabecera, FondoFijo, DataUrlCajaChica
} from '../../models/CajaChicaModel';
import {
  ConsultaConfiguracion, DatosRendicion, EventoContabilizacion
} from "@root/registrocpe/modules/monitor-viajes/components/detalle-monitor-contabilizacion/detalle-monitor-contabilizacion.component";
import {FormsModule} from "@angular/forms";
import {LoadingService} from "@root/main/shared/services/loading/loading.service";
import moment from "moment";

@Component({
  selector: 'app-detalle-caja-chica',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './detalle-caja-chica.component.html',
  styleUrl: './detalle-caja-chica.component.scss'
})
export class DetalleCajaChicaComponent implements OnInit, OnChanges {

  // Inputs del componente
  @Input() responsable:any="";
  @Input() cajaChicaId: string | number = '';
  @Input() modoCompacto: boolean = true;
  @Input() soloLectura: boolean = false; // Si es true, oculta el botón de contabilizar

  // Datos de la interfaz
  cabecera: Cabecera | null = null;
  detallesGastos: DetallePosicion[] = [];
  detalleUrl:DataUrlCajaChica[]=[];
  datosCompletos: DetalleCajaChica | null = null; // Guardamos toda la respuesta para el POST
  fondoFijo: FondoFijo[] = [];

  // Estado
  cargandoDatos: boolean = false;
  estadoListo: boolean = false;
  mensajeError: string = '';

  // Estado de contabilización
  contabilizando: boolean = false;
  mostrarConfirmacion: boolean = false;
  contabilizacionExitosa: boolean = false;

  // ✅ CAMBIO: Usar MonitorViajesService en lugar de CajaChicaService
  constructor(private monitorViajesService: MonitorViajesService,private loading:LoadingService) { }

  ngOnInit(): void {
    if (this.cajaChicaId) {
      this.cargarDatosDesdeApi();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['cajaChicaId'] && !changes['cajaChicaId'].firstChange) {
      this.cargarDatosDesdeApi();
    }
  }

  // Método para cargar datos desde el API
  cargarDatosDesdeApi(): void {
    if (!this.cajaChicaId) return;

    this.cargandoDatos = true;
    this.loading.show();
    this.estadoListo = false;
    this.mensajeError = '';
    this.contabilizacionExitosa = false;
    this.monitorViajesService.cargarConfiguracion().subscribe(
      config => {
        this.configuracion = config.data;
        this.monitorViajesService.getDetalleCajaChica(this.cajaChicaId.toString()).subscribe({
          next: (response) => {
            if (response.data) {
              // Guardar todos los datos para el POST
              this.datosCompletos = response.data;

              // Extraer datos para la vista
              this.cabecera = response.data.cabecera;
              this.detallesGastos = response.data.detalle_posicion || [];
              this.fondoFijo = response.data.fondo_fijo;
              this.detalleUrl=response.data.data_url;
              this.estadoListo = true;

              console.log('Datos cargados:', response.data);
              this.loading.hide()
            } else {
              this.mensajeError = 'No se encontraron datos para esta caja chica.';
            }
            this.cargandoDatos = false;
          },
          error: (error) => {
            console.error('Error al cargar detalle de caja chica:', error);
            this.mensajeError = 'Error al cargar los datos. Por favor intente nuevamente.';
            this.cargandoDatos = false;
          }
        });

      },

    );


  }



  formularioValido: boolean = false;
  estadoContabilizado: boolean = false;
  fechaUltimaModificacion: Date = new Date();

  // Modelo simplificado
  datosRendicion: any = {
    nro_liq: '',
    cajo_number: '',
    comp_code: '',
    currency: '',
    period:'',
    responsable:'',
    fechaUltimaModificacion: new Date()
  };

  actualizarEstadoFormulario(): void {
    this.formularioValido = true;
    this.fechaUltimaModificacion = new Date();
    this.datosRendicion.fechaUltimaModificacion = new Date();
/*
    this.eventoContabilizacion.emit({
      tipo: 'validacion',
      datosRendicion: this.datosRendicion,
      filas: this.filasTabla,
      valido: this.formularioValido,
      payload: this.detalleapi,
      estadoContabilizado: this.estadoContabilizado
    });*/
  }



  configuracion!: ConsultaConfiguracion;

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



    this.searchableDropdowns[dropdownId].isOpen = false;
    this.actualizarEstadoFormulario();
  }
  searchableDropdowns: { [key: string]: { isOpen: boolean; searchText: string; filteredOptions: any[] } } = {};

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


  // Mostrar modal de confirmación
  abrirConfirmacion(): void {
    if (!this.datosCompletos) {
      alert('No hay datos disponibles para contabilizar');
      return;
    }
    this.mostrarConfirmacion = true;
  }

  // Cancelar contabilización
  cancelarContabilizacion(): void {
    this.mostrarConfirmacion = false;
  }

  // Confirmar y ejecutar contabilización
  confirmarContabilizacion(): void {
    if (!this.datosCompletos) {
      this.mensajeError = 'No hay datos disponibles para contabilizar';
      return;
    }

    this.contabilizando = true;
    this.mensajeError = '';

    console.log('Enviando datos para contabilizar:', this.datosCompletos);

  /*  // ✅ CAMBIO: Usar monitorViajesService
    this.monitorViajesService.contabilizarCajaChica(this.datosCompletos).subscribe({
      next: (response) => {
        console.log('Respuesta de contabilización:', response);
        this.contabilizacionExitosa = true;
        this.mostrarConfirmacion = false;
        this.contabilizando = false;

        // Mostrar mensaje de éxito
        setTimeout(() => {
          alert('✓ Contabilización realizada exitosamente');
          // Opcional: recargar datos
          this.cargarDatosDesdeApi();
        }, 500);
      },
      error: (error) => {
        console.error('Error al contabilizar:', error);
        this.mensajeError = error.error?.message || 'Error al contabilizar. Por favor intente nuevamente.';
        this.contabilizando = false;
        this.mostrarConfirmacion = false;
      }
    });*/
  }

  // Método auxiliar para formatear importes
  formatearImporte(importe: any): string {
    if (!importe) return '0.00';
    const num = typeof importe === 'string' ? parseFloat(importe) : importe;
    return new Intl.NumberFormat('es-PE', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(num);
  }

  // Verificar si hay datos en detalles de gastos
  get tieneDetallesGastos(): boolean {
    return this.detallesGastos && this.detallesGastos.length > 0;
  }

  // Calcular total de gastos
  get totalGastos(): number {
    if (!this.tieneDetallesGastos) return 0;
    return this.detallesGastos.reduce((total, detalle) => {
      const importe = typeof detalle.h_payments === 'string'
        ? parseFloat(detalle.h_payments)
        : detalle.h_payments;
      return total + (importe || 0);
    }, 0);
  }

  // Verificar si se puede contabilizar
  get puedeContabilizar(): boolean {
    return this.estadoListo &&
      !this.contabilizando &&
      !this.contabilizacionExitosa &&
      this.tieneDetallesGastos &&
      !this.soloLectura;
  }

  protected formatearFecha(yyyymmdd: string, ddmmyyyy: string, document_date: string) {
    try {


      return moment( document_date, yyyymmdd).format(ddmmyyyy);

    }catch (e){
      return document_date;
    }
  }

  protected contabilizarDocumento() {
    this.loading.show();
    let payload:TablaDetalle ={
      i_gastos:'X',
      i_ingresos:'',
      i_cab_cch: {
        nro_liq: this.cabecera?.nro_liq || '',
        cajo_number: this.cabecera?.cajo_number || '',
        comp_code: this.cabecera?.comp_code || '',
        currency: this.cabecera?.currency || '',
        period: this.cabecera?.period || '',
        responsable: this.responsable
      },
      it_det_cch: this.detallesGastos.map((detalle,index)=>{
        console.log(detalle.posting_date)
        let data : DetalleItem={
          pos_liq: String(index+1),
          stcd1: detalle.stcd1,
          raz_social: detalle.raz_social,
          bp_name: detalle.bp_name,
          document_date: detalle.document_date,
          posting_date: this.formatearFecha( 'YYYY-MM-DD','YYYYMMDD',detalle.posting_date),
          tip_comp: detalle.tip_comp,
          nro_comp: detalle.nro_comp,
          tax_code: detalle.tax_code,
          h_payments: detalle.h_payments,
          transact_number: detalle.transact_number,
          gl_account: detalle.gl_account,
          kostl: detalle.kostl,
          aufnr: detalle.aufnr,
          ps_psp_pnr: detalle.ps_psp_pnr
        }
        return data;

      }),
      it_data_url: this.detalleUrl.map(value => {
        return {
          ruc_prov: value.ruc_prov,
          doc_type: value.doc_type,
          doc_sernum: value.doc_sernum,
          titulo: value.titulo,
          url: value.url
        }
      })
    }

    this.monitorViajesService.contabilizarCajaChica(payload).subscribe(value => {
      console.log(value);

      alert(value.message)

      if(value.success){
        this.estadoContabilizado = true;
        this.actualizarEstadoFormulario();
        this.eventoContabilizacion.emit({
          tipo: 'contabilizar',
          datosRendicion: this.datosRendicion,
          filas: [],
          valido: this.formularioValido,
          payload: undefined,
          estadoContabilizado: this.estadoContabilizado
        });
      }

      this.loading.hide()
    },error => {
      this.loading.hide()
    })

  }

  @Output() eventoContabilizacion = new EventEmitter<EventoContabilizacion>();
}
