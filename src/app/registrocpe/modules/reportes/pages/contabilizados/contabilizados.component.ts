import {
    Component
} from '@angular/core';
import {
    DecimalPipe,
    NgClass,
    SlicePipe
} from "@angular/common";
import {
    FechaHoraFormatPipe
} from "@root/registrocpe/shared/pipes/fecha-hora-format.pipe";
import {
    NgxPaginationModule
} from "ngx-pagination";
import {
    PropertiesTituloPagina,
    TituloPaginaComponent
} from "@root/registrocpe/shared/components/titulo-pagina/titulo-pagina.component";
import {
    AnulacionModel
} from "@root/registrocpe/modules/anulacion/models/AnulacionModel";
import {
    LoadingService
} from "@root/main/shared/services/loading/loading.service";
import {
    ReportesQueryService
} from "@root/registrocpe/modules/reportes/service/reportes-query.service";
import {
    DetalleFacturaReporteComponent
} from "@root/registrocpe/modules/reportes/components/detalle-factura-reporte/detalle-factura-reporte.component";

import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';


@Component({
    selector: 'app-contabilizados',
    standalone: true,
    imports: [DecimalPipe, FechaHoraFormatPipe, NgxPaginationModule, SlicePipe, TituloPaginaComponent, NgClass, DetalleFacturaReporteComponent],
    providers: [ReportesQueryService,FechaHoraFormatPipe],
    templateUrl: './contabilizados.component.html',
    styleUrl: './contabilizados.component.scss'
})
export class ContabilizadosComponent {
    propiedades: PropertiesTituloPagina = {
        titulo: "Verificación CPE : Consulta de Contabilizados",
        e: "e",
        eactive: true
    }

    currentPage: number = 1;

    data: AnulacionModel[] = []
    temp: AnulacionModel[] = []
    cols: string[] = ["Tipo", "Sociedad", "RUC", "Razon Social", "Tipo Comprobante", "N° Comprobante", "Fecha de Emision", "Moneda", "Importe Base", "IGV", "Total", "Doc.SAP", "Fecha Conta."];
    sociedades: string[] = [];

    constructor(private loading: LoadingService, private service: ReportesQueryService,private fechaHora:FechaHoraFormatPipe) {
    }

    ngOnInit(): void {
        this.loadData()
    }

    loadData() {
        this.loading.show()
        this.service.cargarContabilizados().subscribe(value => {
            this.data = value.data.map(value1 => {
                value1.tempdata = null;
                return value1;
            });
            this.sociedades = [...new Set(value.data.map(value1 => {
                return value1.abbreviation
            }))]

            this.temp = value.data.map(value1 => {
                value1.tempdata = null;
                return value1;
            })
            this.loading.hide();
        }, error => {
            this.loading.hide();
        }, () => {
            this.loading.hide();
        })
    }

    filterGlobal(value: string, contains: string) {
        if (value.trim().length == 0) {
            this.data = this.temp;
            return;
        }
        if (this.data.length > 0) {
            this.currentPage = 1;
            let campos = Object.keys(this.data[0]);
            //search contains in all fields
            this.data = this.temp.filter((item: any) => {
                let found = false;
                campos.forEach((campo: any) => {
                    if (item[campo] != null && item[campo].toString().toLowerCase().includes(value.toLowerCase())) {
                        found = true;
                    }
                });
                return found;
            });
        }
    }

    togleRow(item: AnulacionModel, rowElement: HTMLTableRowElement) {
        let oldstatus = item.open;

        this.data.forEach(value => {
            value.open = false;
        })
        item.open = !oldstatus;
    }

    exportarExcel() {

        let data=this.data.map(value => {

            return {
                "Tipo": value.tipo_documento,
                "Sociedad": value.abbreviation,
                "RUC": value.ruc,
                "Razon Social": value.razon_social,
                "Tipo Comprobante": value.tipo_xml,
                "N° Comprobante": value.comprobante,
                "Fecha de Emision": this.fechaHora.transform(value.emision_date,"YYYY-MM-DDTHH:mm","DD/MM/YYYY"),
                "Moneda": value.currency,
                "Importe Base": value.amount_wth_igv,
                "IGV": value.igv,
                "Total": value.amount,
                "Doc.SAP": value.doc_reference,
                "Fecha Conta.": this.fechaHora.transform(value.fecha_contabilizacion,"YYYY-MM-DD","DD/MM/YYYY")

            }

        })

        // Crear una hoja de trabajo a partir de los datos
        const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(data);

        // Crear un libro de trabajo y agregar la hoja de trabajo
        const workbook: XLSX.WorkBook = { Sheets: { 'Datos': worksheet }, SheetNames: ['Datos'] };

        // Generar el archivo Excel en formato binario
        const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });

        // Llamar a la función saveAs para guardar el archivo
        const dataBlob: Blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
        saveAs(dataBlob, 'Datos.xlsx');
    }

    public sizeLimit=10
    cambiar(value: string) {
        console.log(value)
        this.sizeLimit=parseInt(value)
    }
}
