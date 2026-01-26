import {
    Component,
    OnInit
} from '@angular/core';
import {
    DecimalPipe,
    NgClass,
    SlicePipe
} from "@angular/common";
import {
    DetalleFacturaComponent
} from "@root/registrocpe/modules/contabilizar/components/facturas/detalle-factura/detalle-factura.component";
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
    ReporteContaFacturasModel,
    ReporteContaFacturasUnaceModel
} from "@root/registrocpe/modules/contabilizar/models/ReporteContaFacturasModel";
import {
    ContabilizacionService
} from "@root/registrocpe/modules/contabilizar/service/contabilizacion.service";
import {
    tituloContaFacUNACEM
} from "@root/registrocpe/modules/contabilizar/shared/constantes/titulo-contabilizar-factura";
import {
    CustomDatetimeFormatPipe
} from "@root/registrocpe/shared/pipes/custom-datetime-format.pipe";
import {
    DetalleFacturaUnacemComponent
} from "@root/registrocpe/modules/contabilizar/components/unacem/detalle-factura-unacem/detalle-factura-unacem.component";
import {
    LoadingService
} from "@root/main/shared/services/loading/loading.service";

@Component({
  selector: 'app-contabilizar-facturas-unacem',
  standalone: true,
    imports: [TituloPaginaComponent, NgClass, CustomDatetimeFormatPipe, FechaHoraFormatPipe, NgxPaginationModule, DecimalPipe, SlicePipe, DetalleFacturaUnacemComponent],
  templateUrl: './contabilizar-facturas-unacem.component.html',
  styleUrl: './contabilizar-facturas-unacem.component.scss'
})
export class ContabilizarFacturasUnacemComponent  implements OnInit{

    currentPage: number = 1;
    data: ReporteContaFacturasUnaceModel[] = []
    temp: ReporteContaFacturasUnaceModel[] = []
    protected readonly tituloContaFac = tituloContaFacUNACEM;



    constructor(private contaService: ContabilizacionService,private loadingService:LoadingService) {
    }

    ngOnInit(): void {
        this.loadData()
    }

    loadData() {
        this.loadingService.show()
        this.contaService.getReporteFacturasUnacem().subscribe(value => {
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
        if(value.trim().length==0){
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
    togleRow(item: ReporteContaFacturasUnaceModel, rowElement: HTMLTableRowElement) {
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
