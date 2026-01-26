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
    TituloPaginaComponent
} from "@root/registrocpe/shared/components/titulo-pagina/titulo-pagina.component";
import {
    ReporteContaFacturasUnaceModel,
    ReporteServiciosPublicosModel
} from "@root/registrocpe/modules/contabilizar/models/ReporteContaFacturasModel";
import {
    tituloContaFacServiciosPublicos
} from "@root/registrocpe/modules/contabilizar/shared/constantes/titulo-contabilizar-factura";
import {
    ContabilizacionService
} from "@root/registrocpe/modules/contabilizar/service/contabilizacion.service";
import {
    DetalleServiciosComponent
} from "@root/registrocpe/modules/contabilizar/components/servicios-publicos/detalle-servicios/detalle-servicios.component";
import {
    CustomDatetimeFormatPipe
} from "@root/registrocpe/shared/pipes/custom-datetime-format.pipe";
import {
    LoadingService
} from "@root/main/shared/services/loading/loading.service";

@Component({
    selector: 'app-contabilizar-servicios-publicos',
    standalone: true,
    imports: [TituloPaginaComponent, NgClass, CustomDatetimeFormatPipe, FechaHoraFormatPipe, NgxPaginationModule, DecimalPipe, SlicePipe, DetalleServiciosComponent],
    templateUrl: './contabilizar-servicios-publicos.component.html',
    styleUrl: './contabilizar-servicios-publicos.component.scss'
})
export class ContabilizarServiciosPublicosComponent {
    currentPage: number = 1;
    data: ReporteServiciosPublicosModel[] = []
    temp: ReporteServiciosPublicosModel[] = []
    protected readonly tituloContaFac = tituloContaFacServiciosPublicos;


    constructor(private contaService: ContabilizacionService,private loadingService:LoadingService) {
    }

    ngOnInit(): void {
        this.loadData()
    }

    loadData() {
        this.loadingService.show()
        this.contaService.getReporteServiciosPublicos().subscribe(value => {
            this.data = value.data.map(value1 => {
                value1.tempdata = null;
                return value1;
            });
            this.temp = value.data.map(value1 => {
                value1.tempdata = null;
                return value1;
            })
            this.loadingService.hide()
        },error => {
            this.loadingService.hide()
        },() => {
            this.loadingService.hide()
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

    togleRow(item: ReporteServiciosPublicosModel, rowElement: HTMLTableRowElement) {
        let oldstatus = item.open;

        this.data.forEach(value => {
            value.open = false;
        })
        item.open = !oldstatus;
    }
    public sizeLimit=10
    cambiar(value: string) {
        console.log(value)
        this.sizeLimit=parseInt(value)
    }
}
