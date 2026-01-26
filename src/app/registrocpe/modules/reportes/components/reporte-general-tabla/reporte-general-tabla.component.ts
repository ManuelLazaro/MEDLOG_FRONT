import {
    Component,
    Input,
    OnInit,
    ViewEncapsulation
} from '@angular/core';
import {
    AngularGridInstance,
    AngularSlickgridModule,
    Column,
    ExtensionName,
    Formatter,
    Formatters,
    GridOption,
    GridService,
    SlickDataView,
    SlickGrid,
    SlickRowDetailView
} from "angular-slickgrid";

import {
    SlickCustomTooltip
} from "@slickgrid-universal/custom-tooltip-plugin";

import {
    ExcelExportService
} from '@slickgrid-universal/excel-export';

import {
    ReporteGeneralModel
} from "@root/registrocpe/modules/reportes/models/ReporteGeneralModel";


import moment
    from "moment-timezone";

@Component({
    selector: 'app-reporte-general-tabla',
    standalone: true,
    imports: [AngularSlickgridModule],
    templateUrl: './reporte-general-tabla.component.html',
    styleUrl: './reporte-general-tabla.component.scss',
    encapsulation: ViewEncapsulation.None
})
export class ReporteGeneralTablaComponent implements OnInit {
    excelExportService: ExcelExportService;

    modalEmail: boolean = false;

    @Input() mensajes: any[] = [];
    @Input() data: ReporteGeneralModel[] = [];
    columnas: Column[] = [];
    gridConfig!: GridOption;
    angularGrid!: AngularGridInstance;
    addon!: SlickRowDetailView;

    grid!: SlickGrid;
    gridService!: GridService;
    dataView!: SlickDataView;

    constructor() {
        this.excelExportService = new ExcelExportService();
        this.generarColumnas();
        this.generarConfig();


    }

    test() {
        const rowDetailInstance = this.angularGrid.extensionService.getExtensionInstanceByName(ExtensionName.rowDetailView);
        let data = this.dataView.getItemById(21606);
        rowDetailInstance.collapseDetailView(data, false);
        rowDetailInstance.expandDetailView(data);

    }

    ngOnInit(): void {


    }

    tooltipFormatter(row: number, cell: number, value: any, column: Column, dataContext: any, grid: SlickGrid) {
        const tooltipTitle = '';
        const effortDrivenHtml = Formatters.checkmarkMaterial(row, cell, dataContext.effortDriven, column, dataContext, grid) as HTMLElement;
        return value;
    }


    generarColumnas() {
      this.columnas = [
        // Identificación del documento
        { id: 'id', name: 'ID', field: 'id', sortable: true, minWidth: 40, maxWidth: 60 },
        { id: 'ruc', name: 'RUC', field: 'ruc', sortable: true, minWidth: 100, maxWidth: 120 },
        { id: 'nombres_razon_social', name: 'Nombre/Razón Social', field: 'nombres_razon_social', sortable: true, minWidth: 150 },
        { id: 'razon_social', name: 'Razón Social Alterna', field: 'razon_social', sortable: true, minWidth: 150 },
        { id: 'nro_doc_identidad', name: 'N° Doc. Identidad', field: 'nro_doc_identidad', sortable: true, minWidth: 100 },
        { id: 'tipo_doc_identidad', name: 'Tipo Doc. Identidad', field: 'tipo_doc_identidad', sortable: true, minWidth: 60 },
        { id: 'tipo_cp_doc', name: 'Tipo Comprobante', field: 'tipo_cp_doc', sortable: true, minWidth: 60 },
        { id: 'serie_cdp', name: 'Serie', field: 'serie_cdp', sortable: true, minWidth: 60 },
        { id: 'nro_cdp_inicial', name: 'N° Comprobante', field: 'nro_cdp_inicial', sortable: true, minWidth: 80 },
        { id: 'nro_cdp_final', name: 'N° Final', field: 'nro_cdp_final', sortable: true, minWidth: 80 },
        { id: 'clu', name: 'CLU', field: 'clu', sortable: true, minWidth: 100 },
        { id: 'est_comp', name: 'Estado Comp.', field: 'est_comp', sortable: true, minWidth: 60 },

        // Fechas
        {
          id: 'fecha_emision',
          name: 'F. Emisión',
          field: 'fecha_emision',
          sortable: true,
          minWidth: 100,
          formatter: (_row, _cell, value, _colDef, data) => {
            return data.fecha_emision ? moment(data.fecha_emision, "DD/MM/YYYY").format("DD/MM/YYYY") : "";
          }
        },
        {
          id: 'fecha_emision_doc_modificado',
          name: 'F. Doc. Modif.',
          field: 'fecha_emision_doc_modificado',
          sortable: true,
          minWidth: 100,
          formatter: (_row, _cell, value, _colDef, data) => {
            return data.fecha_emision_doc_modificado ? moment(data.fecha_emision_doc_modificado, "DD/MM/YYYY").format("DD/MM/YYYY") : "";
          }
        },
        {
          id: 'fecha_vcto_pago',
          name: 'F. Vcto',
          field: 'fecha_vcto_pago',
          sortable: true,
          minWidth: 100,
          formatter: (_row, _cell, value, _colDef, data) => {
            return data.fecha_vcto_pago ? moment(data.fecha_vcto_pago, "DD/MM/YYYY").format("DD/MM/YYYY") : "";
          }
        },
        { id: 'periodo', name: 'Periodo', field: 'periodo', sortable: true, minWidth: 80 },
        { id: 'periodo_dato', name: 'Periodo Dato', field: 'periodo_dato', sortable: true, minWidth: 80 },

        // Montos base y descuentos
        { id: 'bi_gravada', name: 'Base Gravada', field: 'bi_gravada', sortable: true, minWidth: 100, cssClass: "text-right" },
        { id: 'bi_grav_ivap', name: 'Base Grav. IVAP', field: 'bi_grav_ivap', sortable: true, minWidth: 100, cssClass: "text-right" },
        { id: 'dscto_bi', name: 'Dscto Base', field: 'dscto_bi', sortable: true, minWidth: 100, cssClass: "text-right" },
        { id: 'dscto_igv_ipm', name: 'Dscto IGV/IPM', field: 'dscto_igv_ipm', sortable: true, minWidth: 100, cssClass: "text-right" },

        // Tributos
        { id: 'igv_ipm', name: 'IGV/IPM', field: 'igv_ipm', sortable: true, minWidth: 100, cssClass: "text-right" },
        { id: 'ivap', name: 'IVAP', field: 'ivap', sortable: true, minWidth: 100, cssClass: "text-right" },
        { id: 'isc', name: 'ISC', field: 'isc', sortable: true, minWidth: 100, cssClass: "text-right" },
        { id: 'icbper', name: 'ICBPER', field: 'icbper', sortable: true, minWidth: 100, cssClass: "text-right" },
        { id: 'otros_tributos', name: 'Otros Trib.', field: 'otros_tributos', sortable: true, minWidth: 100, cssClass: "text-right" },

        // Totales
        { id: 'total_cp', name: 'Total Comprobante', field: 'total_cp', sortable: true, minWidth: 120, cssClass: "text-right" },
        { id: 'valor_facturado_exportacion', name: 'Val. Facturado Exp.', field: 'valor_facturado_exportacion', sortable: true, minWidth: 120, cssClass: "text-right" },
        { id: 'valor_fob_embarcado', name: 'Val. FOB Embarcado', field: 'valor_fob_embarcado', sortable: true, minWidth: 120, cssClass: "text-right" },
        { id: 'valor_op_gratuitas', name: 'Val. Op. Gratuitas', field: 'valor_op_gratuitas', sortable: true, minWidth: 120, cssClass: "text-right" },
        { id: 'mto_exonerado', name: 'Monto Exonerado', field: 'mto_exonerado', sortable: true, minWidth: 120, cssClass: "text-right" },
        { id: 'mto_inafecto', name: 'Monto Inafecto', field: 'mto_inafecto', sortable: true, minWidth: 120, cssClass: "text-right" },

        // Moneda y tipo de cambio
        { id: 'moneda', name: 'Moneda', field: 'moneda', sortable: true, minWidth: 60 },
        { id: 'tipo_cambio', name: 'Tipo Cambio', field: 'tipo_cambio', sortable: true, minWidth: 80 },

        // Documentos relacionados
        { id: 'tipo_cp_modificado', name: 'Tipo CP Modif.', field: 'tipo_cp_modificado', sortable: true, minWidth: 80 },
        { id: 'serie_cp_modificado', name: 'Serie CP Modif.', field: 'serie_cp_modificado', sortable: true, minWidth: 80 },
        { id: 'nro_cp_modificado', name: 'Nro CP Modif.', field: 'nro_cp_modificado', sortable: true, minWidth: 100 },
        { id: 'tipo_nota', name: 'Tipo Nota', field: 'tipo_nota', sortable: true, minWidth: 80 },

        // Info adicional
        { id: 'car_sunat', name: 'CAR Sunat', field: 'car_sunat', sortable: true, minWidth: 160 },
        { id: 'dam_cp', name: 'DAM CP', field: 'dam_cp', sortable: true, minWidth: 120 },
        { id: 'id_proyecto_operadores', name: 'ID Proyecto', field: 'id_proyecto_operadores', sortable: true, minWidth: 100 },
        { id: 'tipo_operacion', name: 'Tipo Operación', field: 'tipo_operacion', sortable: true, minWidth: 80 }
      ];

    }

    generarConfig() {

        this.gridConfig = {
            enableAutoResize: true,
            enableAutoSizeColumns: true,
            enableColumnReorder: false,
            enableSorting: true,
            gridHeight: 800,
            gridWidth: "100%",
            enableExcelExport: true,
            enableMouseWheelScrollHandler: true, // @ts-ignore
            externalResources: [new SlickCustomTooltip(), this.excelExportService],
            customTooltip: {
                formatter: this.tooltipFormatter.bind(this) as Formatter,
                usabilityOverride: (args) => (args.cell !== 0 && args?.column?.id !== 'action'),
            },

            forceSyncScrolling: true, // @ts-ignore
            gridMenu: {
                hideExportExcelCommand: true,
                commandItems: []
            },
            datasetIdPropertyName: "id",
            syncColumnCellResize: true,
            enableAutoTooltip: true,
            enableRowDetailView: false,
            forceFitColumns: true,


        };
    }


    angularGridReady(angularGrid: any) {
        this.angularGrid = angularGrid.detail;
        this.dataView = angularGrid.detail.dataView;
        this.grid = angularGrid.detail.slickGrid as SlickGrid;
        this.gridService = angularGrid.detail.gridService;


    }


}
