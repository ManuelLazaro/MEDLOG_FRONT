import {
    Component,
    ElementRef,
    Input,
    ViewChild
} from '@angular/core';
import {
    DatePipe,
    DecimalPipe,
    NgClass
} from "@angular/common";
import {
    FileItemComponent
} from "@root/registrocpe/modules/contabilizar/shared/components/file-item/file-item.component";
import {
    PaginatorModule
} from "primeng/paginator";
import {
    PreventDoubleClickDirective
} from "@root/registrocpe/shared/directives/prevent-double-click.directive";
import {
    SafePdfPipe
} from "@root/registrocpe/shared/pipes/safe-pdf.pipe";
import {
    PosicioneAnul,
    RespuestaAnulacion
} from "@root/registrocpe/modules/anulacion/models/AnulacionModel";
import {
    DATOS_RET
} from "@root/registrocpe/modules/contabilizar/constants/datosrete";
import {
    AnulacionService
} from "@root/registrocpe/modules/anulacion/service/anulacion.service";
import {
    LoadingService
} from "@root/main/shared/services/loading/loading.service";
import moment
    from "moment-timezone";

import {
    Config
} from '@root/config';
import {
    DetalleComprobanteContabilizado,
    ReportesContabilizadosModel
} from "@root/registrocpe/modules/reportes/models/ReportesContabilizadoModel";
import {
    NgxTooltip
} from "@ngx-popovers/tooltip";
import {
    ReportesQueryService
} from "@root/registrocpe/modules/reportes/service/reportes-query.service";

@Component({
    selector: 'app-detalle-factura-reporte',
    standalone: true,
    imports: [DatePipe, DecimalPipe, FileItemComponent, PaginatorModule, SafePdfPipe, NgClass, NgxTooltip],
    templateUrl: './detalle-factura-reporte.component.html',
    styleUrl: './detalle-factura-reporte.component.scss'
})
export class DetalleFacturaReporteComponent {
    @Input() item!: ReportesContabilizadosModel;
    data!: DetalleComprobanteContabilizado;

    //select
    @ViewChild("ret") selectInput!: ElementRef;

    @ViewChild("indiret") selectInputret!: ElementRef;


    retencioneslist = DATOS_RET;
    retencionesselected: any[] = []

    dataanticipos: any[] = [];

    respuestaAnulacion: RespuestaAnulacion[] = [];

    loading: boolean = false;
    pardata: boolean = false;
    indexvista: number = 1;
    datosUsuario: {
        fechaContabilizacion: any,
        status: boolean,
        docSap: string,
        fechaBase: any,
        cabecera: string
    } = {
            fechaContabilizacion: () => {
                return new Date().toLocaleString("en-CA", {
                    year: 'numeric',
                    month: '2-digit',
                    day: '2-digit',
                    timeZone: "America/lima"
                });
            },
            fechaBase: () => {
                return new Date().toLocaleString("en-CA", {
                    year: 'numeric',
                    month: '2-digit',
                    day: '2-digit',
                    timeZone: "America/lima"
                });
            },
            status: false,
            docSap: "",
            cabecera: ""

        }

    documentosOrdenados: any[] = [];
    retencion1: any = "";
    protected readonly Config = Config;

    // Propiedades faltantes para el build
    disableInputs: boolean = false;
    total: number = 0;
    dataAgrupada: any[] = [];
    expanded: boolean = false;

    constructor(private service: ReportesQueryService, private loadingService: LoadingService) {


    }

    ngOnInit(): void {


        if (this.item != undefined) {

            if (this.item.tempdata != null) {

                this.data = this.item.tempdata.temp;
                this.datosUsuario = this.item.tempdata.datosUsuario;
                this.respuestaAnulacion = this.item.tempdata.resp;
                this.retencion1 = this.item.tempdata.ret;
                this.listaRetenciones(this.retencion1);
                for (let i = 0; i < this.data.detalleArchivos.length; i += 3) {
                    this.documentosOrdenados.push(this.data.detalleArchivos.slice(i, i + 3))
                }
                this.loading = true;
            }
        }

    }

    ngAfterViewInit(): void {

        if (this.item.tempdata != null) {
        } else {
            this.loadingService.show()
            console.log(this.item)
            this.service.getDetalleComprobante(this.item.comprobante, this.item.id_email, this.item.ruc, this.item.cod_comprobante).subscribe(value => {
                this.data = value.data;
                for (let i = 0; i < value.data.detalleArchivos.length; i += 3) {
                    this.documentosOrdenados.push(value.data.detalleArchivos.slice(i, i + 3))
                }
                this.loading = true;


                this.loadingService.hide();

            }, error => {
                this.loadingService.hide();
            }, () => {
                this.loadingService.hide();
            })
        }


    }

    cambiarVistaTab(number: number) {
        this.indexvista = number;
    }

    cargarAnticipos() {

    }

    listaRetenciones(value: string) {
        this.retencionesselected = this.retencioneslist.filter(a => a.indicador_tipo_retencion == value)
    }

    contabilizar() {



    }

    cambiarVista(number: number) {
        this.indexvista = number;
    }

    abrirModalModelos(iconmodelos: HTMLElement) {

    }

    utilizarModelo(value: string) {

    }

    guardarModelo(value: string) {

    }

    abrirModalCuentaMayor(iconocuenta: HTMLElement) {

    }

    modificarDataFactura() {

    }

    abrirModalCeCo(iconoceco: HTMLElement) {

    }

    updateIva(numDoc: string, target: any, posDoc: string) {
        console.log('Update IVA:', numDoc, target.value, posDoc);
    }

    updateIvaCuentaMayor(numDoc: string, target: any, posDoc: string) {
        console.log('Update IVA Cuenta Mayor:', numDoc, target.value, posDoc);
    }

    sumarData(posiciones: PosicioneAnul[]) {
        return posiciones.reduce(function (sum: any, tax: any) {
            return sum + tax.valor_neto;
        }, 0).toFixed(2);

    }

    calcularTotalPosiciones() {

        return this.data.detalleSap.flatMap(a => a.posiciones).map(a => a.valor_neto).reduce((a, b) => a + b, 0).toFixed(2);
    }
}
