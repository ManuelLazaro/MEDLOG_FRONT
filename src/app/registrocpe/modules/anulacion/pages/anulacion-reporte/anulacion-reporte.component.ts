import {
    Component,
    OnInit
} from '@angular/core';
import {
    PropertiesTituloPagina,
    TituloPaginaComponent
} from "@root/registrocpe/shared/components/titulo-pagina/titulo-pagina.component";
import {
    TableModule
} from "primeng/table";
import {
    LoadingService
} from "@root/main/shared/services/loading/loading.service";
import {
    AnulacionService
} from "@root/registrocpe/modules/anulacion/service/anulacion.service";
import {
    DecimalPipe,
    NgClass,
    SlicePipe
} from "@angular/common";
import {
    AnulacionModel
} from "@root/registrocpe/modules/anulacion/models/AnulacionModel";
import {
    FechaHoraFormatPipe
} from "@root/registrocpe/shared/pipes/fecha-hora-format.pipe";
import {
    DetalleAnulacionFacturaComponent
} from "@root/registrocpe/modules/anulacion/components/detalle-factura/detalle-anulacion-factura.component";
import {
    NgxPaginationModule
} from "ngx-pagination";


@Component({
    selector: 'app-anulacion-reporte',
    standalone: true,
    imports: [NgClass, TableModule, TituloPaginaComponent, FechaHoraFormatPipe, DetalleAnulacionFacturaComponent, DecimalPipe, NgxPaginationModule, SlicePipe,],
    templateUrl: './anulacion-reporte.component.html',
    providers: [AnulacionService],
    styleUrl: './anulacion-reporte.component.scss'
})
export class AnulacionReporteComponent implements OnInit {

    propiedades: PropertiesTituloPagina = {
        titulo: "Anulacion CPE",
        e: "e",
        eactive: true
    }

    currentPage: number = 1;
    data: AnulacionModel[] = []
    temp: AnulacionModel[] = []
    cols: string[] = ["Tipo", "Sociedad", "RUC", "Razon Social","Tipo Comprobante", "N° Comprobante", "Fecha de Emision", "Moneda", "Importe Base", "IGV", "Total", "Doc.SAP","Fecha Conta."];
     sociedades: string[]=[];

    constructor(private loading: LoadingService, private service: AnulacionService) {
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
            this.sociedades=[...new Set(value.data.map(value1 => {
                return value1.abbreviation
            }))]

            this.temp = value.data.map(value1 => {
                value1.tempdata = null;
                return value1;
            })
            this.loading.hide();
        },error => {
            this.loading.hide();
        },() => {
            this.loading.hide();
        })
    }

    filterGlobal(value: string, contains: string) {
        if (value.trim().length == 0) {
            this.data = this.temp;
            return;
        }
        if (this.data.length > 0) {
            this.currentPage=1;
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

}
