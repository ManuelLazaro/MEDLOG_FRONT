import {
    AfterViewInit,
    Component,
    ElementRef,
    Input,
    OnInit,
    ViewChild
} from '@angular/core';
import {
    DatePipe,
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
    DATOS_RET
} from "@root/registrocpe/modules/contabilizar/constants/datosrete";

import {
    LoadingService
} from "@root/main/shared/services/loading/loading.service";
import moment
    from "moment-timezone";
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
    Config
} from '@root/config';
import {
    AnulacionService
} from "@root/registrocpe/modules/anulacion/service/anulacion.service";
import {
    AnulacionModel,
    DetalleComprobanteAnulacion,
    PosicioneAnul,
    RespuestaAnulacion
} from "@root/registrocpe/modules/anulacion/models/AnulacionModel";
import {
    NgxTooltip
} from "@ngx-popovers/tooltip";

@Component({
    selector: 'app-detalle-factura-anulacion',
    standalone: true,
    imports: [DecimalPipe, FechaHoraFormatPipe, NgxPaginationModule, SlicePipe, TituloPaginaComponent, DatePipe, FileItemComponent, PaginatorModule, PreventDoubleClickDirective, SafePdfPipe, NgClass, NgxTooltip],
    templateUrl: './detalle-anulacion-factura.component.html',
    styleUrl: './detalle-anulacion-factura.component.scss'
})
export class DetalleAnulacionFacturaComponent implements OnInit, AfterViewInit {
    @Input() item!: AnulacionModel;
    data!: DetalleComprobanteAnulacion;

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

    constructor(private service: AnulacionService, private loadingService: LoadingService) {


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

    }

    cargarAnticipos() {

    }

    listaRetenciones(value: string) {
        this.retencionesselected = this.retencioneslist.filter(a => a.indicador_tipo_retencion == value)
    }

    contabilizar() {

        console.log(this.retencion1)
        if (this.retencion1 == "") {
            alert("Seleccione un motivo de anulación")
            return;
        }

        this.loadingService.show();
        let dataanulacion = {
            id_email: this.item.id_email,
            ruc: this.item.ruc,
            comprobante: this.item.comprobante,
            cod_comprobante: this.item.cod_comprobante,
            BUKRS: this.item.abbreviation,
            BELNR: this.data.detalleComprobante[0].documentofi,
            GJAHR: this.data.detalleComprobante[0].ejercicio,
            STGRD: this.retencion1,
            BUDAT: moment(this.data.detalleComprobante[0].fecha_contabilizacion, "YYYY-MM-DD").format("YYYYMMDD"),
        }


        this.service.anularComprobante(dataanulacion).subscribe(value => {

            if (value.success) {


                this.service.validarSap(this.item.id_email).subscribe(value1 => {
                    alert(value.message)



                    this.datosUsuario.status = true;
                    this.item.anulado = true;
                    this.respuestaAnulacion = value.data;
                    this.item.tempdata = {
                        datosUsuario: this.datosUsuario,
                        temp: JSON.parse(JSON.stringify(this.data)),
                        ret: this.retencion1,
                        resp: this.respuestaAnulacion
                    }
                })



            } else {

                if (value.message.trim().length==0) {


                    if (value.data.length > 0) {
                        alert(value.data[0].message)
                    } else {
                        alert("Anulación realizada correctamente")
                    }
                } else {
                    alert(value.message)
                }

            }
            this.loadingService.hide()

        }, error => {
            this.loadingService.hide()
        }, () => {
            this.loadingService.hide()
        })




    }

    cambiarVista(number: number) {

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

    sumarData(posiciones: PosicioneAnul[]) {
        return posiciones.reduce(function (sum: any, tax: any) {
            return sum + tax.valor_neto;
        }, 0).toFixed(2);

    }

    calcularTotalPosiciones() {

        return this.data.detalleSap.flatMap(a => a.posiciones).map(a => a.valor_neto).reduce((a, b) => a + b, 0).toFixed(2);
    }
}
