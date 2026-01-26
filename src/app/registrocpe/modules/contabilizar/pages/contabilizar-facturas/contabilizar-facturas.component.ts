import {
    Component,
    OnInit
} from '@angular/core';
import {
    TituloPaginaComponent
} from "@root/registrocpe/shared/components/titulo-pagina/titulo-pagina.component";
import {
    tituloContaFac
} from "@root/registrocpe/modules/contabilizar/shared/constantes/titulo-contabilizar-factura";
import {
    DecimalPipe,
    NgClass,
    SlicePipe
} from "@angular/common";
import {
    ContabilizacionService
} from "@root/registrocpe/modules/contabilizar/service/contabilizacion.service";
import {
    ReporteContaFacturasModel
} from "@root/registrocpe/modules/contabilizar/models/ReporteContaFacturasModel";
import {
    CustomDatetimeFormatPipe
} from "@root/registrocpe/shared/pipes/custom-datetime-format.pipe";
import {
    FechaHoraFormatPipe
} from "@root/registrocpe/shared/pipes/fecha-hora-format.pipe";
import {
    NgxPaginationModule
} from "ngx-pagination";
import {
    DetalleFacturaComponent
} from "@root/registrocpe/modules/contabilizar/components/facturas/detalle-factura/detalle-factura.component";
import {
    LoadingService
} from "@root/main/shared/services/loading/loading.service";

@Component({
    selector: 'app-contabilizar-facturas',
    standalone: true,
    imports: [TituloPaginaComponent, NgClass, CustomDatetimeFormatPipe, FechaHoraFormatPipe, NgxPaginationModule, DetalleFacturaComponent, DecimalPipe, SlicePipe],
    templateUrl: './contabilizar-facturas.component.html',
    styleUrl: './contabilizar-facturas.component.scss'
})
export class ContabilizarFacturasComponent implements OnInit {

    currentPage: number = 1;
    data: ReporteContaFacturasModel[] = []
    temp: ReporteContaFacturasModel[] = []
    protected readonly tituloContaFac = tituloContaFac;



    constructor(private contaService: ContabilizacionService,private loadingService:LoadingService) {
    }

    ngOnInit(): void {
        this.loadData()
    }

    loadData() {
        this.loadingService.show()
        this.contaService.getReporteFacturasConta().subscribe(value => {
            this.data = value.data.map(value1 => {
                value1.tempdata = null;
                return value1;
            });

            let escenarios = this.data.map(b=>b.escenario);
            this.escenariosData = escenarios.filter((value, index, self) => self.indexOf(value) === index);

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
    togleRow(item: ReporteContaFacturasModel, rowElement: HTMLTableRowElement) {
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
    escenariosData:any[]=[];
    cambiarScenario(value: string) {
        console.log(value)
        this.filterGlobal(value, "escenario")
    }
}
