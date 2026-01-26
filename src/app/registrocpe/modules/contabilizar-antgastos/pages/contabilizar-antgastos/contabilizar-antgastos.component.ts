import { Component, signal, WritableSignal, OnInit } from '@angular/core';
import { tituloContabilizarAntGastos } from '../../shared/titulo-contabilizarAntGastos';
import { ContabilizarAntgastosModel } from '../../models/contabilizar-antgastos.model';
import { ContabilizarAntgastosService } from '../../service/contabilizar-antgastos.service';
import { LoadingService } from '@root/main/shared/services/loading/loading.service';
import { PropertiesTituloPagina, TituloPaginaComponent } from '@root/registrocpe/shared/components/titulo-pagina/titulo-pagina.component';
import { NgxPaginationModule } from 'ngx-pagination';
import { ContabilizarAntgastosDetalleComponent } from "../../components/contabilizar-antgastos-detalle/contabilizar-antgastos-detalle.component";
import { FormsModule } from '@angular/forms';
import { DropdownModule } from 'primeng/dropdown';
import { CalendarModule } from 'primeng/calendar';
import { InputNumberModule } from 'primeng/inputnumber';

@Component({
  selector: 'app-contabilizar-antgastos',
  standalone: true,
  imports: [TituloPaginaComponent, NgxPaginationModule, ContabilizarAntgastosDetalleComponent, FormsModule, DropdownModule, CalendarModule, InputNumberModule],
  providers: [ContabilizarAntgastosService],
  templateUrl: './contabilizar-antgastos.component.html',
  styleUrl: './contabilizar-antgastos.component.css',
})
export class ContabilizarAntgastosComponent implements OnInit {
  protected readonly titulo:PropertiesTituloPagina = tituloContabilizarAntGastos;
  currentPage: number = 1;
  sizeLimit:number = 10;
  data:WritableSignal<ContabilizarAntgastosModel[]> = signal([]);
  tempData:WritableSignal<ContabilizarAntgastosModel[]> = signal([]);
  datosCompletos:WritableSignal<ContabilizarAntgastosModel[]> = signal([]); // Todos los datos cargados
  clase_doc: any[] = [];
  bloq_pago: any[] = [];
  cme: any[] = [];
  via_pago: any[] = [];

  // Opciones para los filtros
  IDs: any[] = [];
  IDsOriginales: any[] = [];
  sociedades: any[] = [];
  tipos: any[] = [
    { label: 'Todos', value: null },
    { label: 'ERE - Entregas a Rendir', value: 'Colaborador' },
    { label: 'ANP - Anticipo de Proveedores', value: 'Proveedor' }
  ];
  solicitantes: any[] = [];
  estados: any[] = [
    { label: 'Todos', value: null },
    { label: 'Pendiente', value: 'Pendiente' },
    { label: 'Autorizado', value: 'Autorizado' },
    { label: 'Anticipo Autorizado', value: 'Anticipo Autorizado' }
  ];

  // Filtros
  filtroSociedad: string | null = null;
  filtroTipo: string | null = null;
  filtroID: string | null = null;
  filtroFechaDesde: Date | null = null;
  filtroFechaHasta: Date | null = null;
  filtroSolicitante: string | null = null;
  filtroEstado: string | null = null;

  // Control de estado
  datosIniciales: boolean = true;


    constructor(private contabilizarAntgastosService: ContabilizarAntgastosService,private loadingService: LoadingService) { }

    ngOnInit(): void {
      console.log("EJECUTE LOAD DATA");
      this.loadData();

    }

    togleRow(item: ContabilizarAntgastosModel) {
        let oldstatus = item.open;

        this.data().forEach(value => {
          value.open = false;
        })
        item.open = !oldstatus;
      }

    loadData() {
      this.loadingService.show();
      this.contabilizarAntgastosService.getAntgastos().subscribe({
        next: (value) => {
          console.log("ESTO TRAE Rendicion de anticipos colaborador y proveedor SERVICe");
          console.log(value);

          // Guardar todos los datos pero NO mostrarlos inicialmente
          this.datosCompletos.set(value.data.anticipos);
          this.tempData.set(value.data.anticipos);
          // NO cargar datos visibles hasta aplicar filtros
          this.data.set([]);

          this.clase_doc = value.data.clase_doc;
          this.bloq_pago = value.data.bloq_pago;
          this.cme = value.data.cme;
          this.via_pago = value.data.via_pago;

          // Cargar opciones de filtros desde los datos
          this.cargarOpcionesFiltros();

          this.loadingService.hide();
        },
        error: () => {
          this.loadingService.hide();
        }
      })
    }

    filterGlobal(value: string) {
      console.log("EJECUTO FILTER GLOBAL CON VALOR: ", value);

      // Si no hay datos cargados, no hacer nada
      if (this.datosIniciales || this.data().length === 0) {
        console.warn('No hay datos cargados para filtrar. Aplique filtros primero.');
        return;
      }

      // Si el valor está vacío, aplicar los filtros actuales nuevamente
      if (value.trim().length == 0) {
        this.aplicarFiltros();
        return;
      }

      // Filtrar localmente los datos ya cargados
      this.currentPage = 1;
      const datosActuales = this.tempData();
      let campos = Object.keys(datosActuales[0]);

      const datosFiltrados = datosActuales.filter((item: any) => {
        let found = false;
        campos.forEach((campo: any) => {
          if (item[campo] != null && item[campo].toString().toLowerCase().includes(value.toLowerCase())) {
            found = true;
          }
        });
        return found;
      });

      this.data.set(datosFiltrados);
    }

    cargarOpcionesFiltros() {
      const datosCompletos = this.datosCompletos();

      // Extraer sociedades únicas con descripción
      const sociedadesMap = new Map<string, string>();
      datosCompletos.forEach(item => {
        if (!sociedadesMap.has(item.sociedad)) {
          sociedadesMap.set(item.sociedad, item.descripcion || '');
        }
      });

      this.sociedades = [
        { label: 'Todos', value: null },
        ...Array.from(sociedadesMap.entries()).map(([sociedad, descripcion]) => ({
          label: descripcion ? `${sociedad} - ${descripcion}` : sociedad,
          value: sociedad
        }))
      ];

      console.log('Sociedades cargadas:', this.sociedades);

      // Extraer IDs únicos
      const idsUnicos = [...new Set(datosCompletos.map(item => item.id))];
      this.IDsOriginales = [
        { label: 'Todos', value: null },
        ...idsUnicos.map(id => ({ label: id, value: id }))
      ];
      this.IDs = [...this.IDsOriginales];

      // Extraer solicitantes únicos (beneficiario - nombre)
      const solicitantesMap = new Map<string, string>();
      datosCompletos.forEach(item => {
        // Filtrar registros con beneficiario vacío, null o undefined
        if (item.beneficiario && item.beneficiario.trim() !== '' && !solicitantesMap.has(item.beneficiario)) {
          solicitantesMap.set(item.beneficiario, item.nombre || '');
        }
      });

      this.solicitantes = [
        { label: 'Todos', value: null },
        ...Array.from(solicitantesMap.entries())
          .filter(([beneficiario, nombre]) => beneficiario && beneficiario.trim() !== '') // Doble validación
          .map(([beneficiario, nombre]) => ({
            label: nombre && nombre.trim() !== '' ? `${beneficiario} - ${nombre}` : beneficiario,
            value: beneficiario
          }))
      ];

      console.log('Solicitantes cargados:', this.solicitantes);
    }

    onTipoChange() {
      console.log('Tipo cambiado:', this.filtroTipo);

      // Limpiar el ID seleccionado cuando cambie el tipo
      this.filtroID = null;

      if (!this.filtroTipo) {
        // Si no hay tipo seleccionado (Todos), mostrar todos los IDs
        this.IDs = [...this.IDsOriginales];
      } else {
        // Filtrar los IDs según el tipo
        const datosCompletos = this.datosCompletos();
        const idsFiltrados = datosCompletos
          .filter(item => item.tipo_anticipo === this.filtroTipo)
          .map(item => item.id);

        const idsUnicos = [...new Set(idsFiltrados)];
        this.IDs = [
          { label: 'Todos', value: null },
          ...idsUnicos.map(id => ({ label: id, value: id }))
        ];

        console.log('IDs filtrados:', this.IDs.length - 1);
      }
    }

    aplicarFiltros() {
      console.log('Aplicando filtros localmente...');
      console.log('filtroSociedad:', this.filtroSociedad);
      console.log('filtroTipo:', this.filtroTipo);
      console.log('filtroID:', this.filtroID);
      console.log('filtroSolicitante:', this.filtroSolicitante);
      console.log('filtroFechaDesde:', this.filtroFechaDesde);
      console.log('filtroFechaHasta:', this.filtroFechaHasta);
      console.log('filtroEstado:', this.filtroEstado);

      this.currentPage = 1;
      this.datosIniciales = false;

      // Simular delay de backend
      this.loadingService.show();

      setTimeout(() => {
        // Filtrar datos localmente
        let datosFiltrados = [...this.datosCompletos()];

        if (this.filtroSociedad) {
          datosFiltrados = datosFiltrados.filter(item => item.sociedad === this.filtroSociedad);
        }

        if (this.filtroTipo) {
          datosFiltrados = datosFiltrados.filter(item => item.tipo_anticipo === this.filtroTipo);
        }

        if (this.filtroID) {
          // @ts-ignore
          datosFiltrados = datosFiltrados.filter(item => item.id === this.filtroID);
        }

        if (this.filtroSolicitante) {
          datosFiltrados = datosFiltrados.filter(item => item.beneficiario === this.filtroSolicitante);
        }

        if (this.filtroFechaDesde) {
          const fechaDesde = this.formatearFecha(this.filtroFechaDesde);
          datosFiltrados = datosFiltrados.filter(item => item.fecha_solicitud >= fechaDesde);
        }

        if (this.filtroFechaHasta) {
          const fechaHasta = this.formatearFecha(this.filtroFechaHasta);
          datosFiltrados = datosFiltrados.filter(item => item.fecha_solicitud <= fechaHasta);
        }

        if (this.filtroEstado) {
          datosFiltrados = datosFiltrados.filter(item => {
            // Lógica para determinar el estado
            if (this.filtroEstado === 'Pendiente') {
              return !item.autorizacion.autorizado;
            } else if (this.filtroEstado === 'Autorizado') {
              return item.autorizacion.autorizado && !item.anticipo.autorizado;
            } else if (this.filtroEstado === 'Anticipo Autorizado') {
              return item.anticipo.autorizado;
            }
            return true;
          });
        }

        console.log('Datos filtrados:', datosFiltrados.length);
        this.data.set(datosFiltrados);
        this.tempData.set(datosFiltrados);
        this.loadingService.hide();
      }, 500); // Simular delay de 500ms
    }

    limpiarFiltros() {
      // Resetear todos los filtros
      this.filtroSociedad = null;
      this.filtroTipo = null;
      this.filtroID = null;
      this.filtroFechaDesde = null;
      this.filtroFechaHasta = null;
      this.filtroSolicitante = null;
      this.filtroEstado = null;
      this.currentPage = 1;

      // Limpiar los datos y volver al estado inicial
      this.data.set([]);
      this.datosIniciales = true;

      // Restaurar todos los IDs
      this.IDs = [...this.IDsOriginales];
    }

    private formatearFecha(fecha: Date): string {
      // Formatear fecha al formato esperado (YYYY-MM-DD)
      const year = fecha.getFullYear();
      const month = String(fecha.getMonth() + 1).padStart(2, '0');
      const day = String(fecha.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    }

   }

