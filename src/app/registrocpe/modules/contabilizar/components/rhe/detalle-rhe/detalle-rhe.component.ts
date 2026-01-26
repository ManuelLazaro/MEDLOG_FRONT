import {
    AfterViewInit,
    Component,
    ElementRef,
    Input,
    OnDestroy,
    OnInit,
    ViewChild
} from '@angular/core';
import {
    DatePipe,
    DecimalPipe,
    JsonPipe,
    NgClass,
    NgStyle
} from "@angular/common";
import {
    FileItemComponent
} from "@root/registrocpe/modules/contabilizar/shared/components/file-item/file-item.component";
import {
    FormsModule
} from "@angular/forms";
import {
    PreventDoubleClickDirective
} from "@root/registrocpe/shared/directives/prevent-double-click.directive";
import {
    SafePdfPipe
} from "@root/registrocpe/shared/pipes/safe-pdf.pipe";
import {
    ReporteContaFacturasModel
} from "@root/registrocpe/modules/contabilizar/models/ReporteContaFacturasModel";
import {
    DetalleComprobanteContaModel,
    Posicione
} from "@root/registrocpe/modules/contabilizar/models/DetalleComprobanteContaModel";
import {
    DATOS_RET
} from "@root/registrocpe/modules/contabilizar/constants/datosrete";
import {
    ContabilizacionService
} from "@root/registrocpe/modules/contabilizar/service/contabilizacion.service";
import {
    LoadingService
} from "@root/main/shared/services/loading/loading.service";
import moment
    from "moment-timezone";
import { Config } from '@root/config';
import {
    NgxTooltip
} from "@ngx-popovers/tooltip";
import {
    FechaHoraFormatPipe
} from "@root/registrocpe/shared/pipes/fecha-hora-format.pipe";
import {
    AngularSplitModule
} from "angular-split";
import {
    DomSanitizer
} from "@angular/platform-browser";

@Component({
  selector: 'app-detalle-rhe',
  standalone: true,
    imports: [JsonPipe, NgClass, FormsModule, DecimalPipe, DatePipe, PreventDoubleClickDirective, FileItemComponent, SafePdfPipe, NgxTooltip, FechaHoraFormatPipe, AngularSplitModule, NgStyle],
    providers: [LoadingService, ContabilizacionService],
  templateUrl: './detalle-rhe.component.html',
  styleUrl: './detalle-rhe.component.scss'
})
export class DetalleRheComponent implements AfterViewInit,OnInit,OnDestroy {

    @Input() item!: ReporteContaFacturasModel;
    data!: DetalleComprobanteContaModel;

    fileExtensions = ['.pdf', '.xml', '.doc', '.docx', '.ppt', '.pptx', '.xls', '.xlsx'];


    //select
    @ViewChild("ret") selectInput!: ElementRef;

    @ViewChild("indiret") selectInputret!: ElementRef;


    retencioneslist = DATOS_RET;
    retencionesselected: any[] = []

    dataanticipos: any[] = [];

    loading: boolean = false;
    pardata: boolean = false;
    indexvista: number = 1;
    datosUsuario: {
        fechaContabilizacion: any,
        status: boolean,
        docSap: string,
        fechaBase: any,
        cabecera:string,
        pdfurl:string,
        clasedoc:string
    } = {
        fechaContabilizacion:moment(new Date().toLocaleString("en-CA", {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            timeZone: "America/lima"
        })).format("YYYY-MM-DD"),
        fechaBase: moment(new Date().toLocaleString("en-CA", {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            timeZone: "America/lima"
        })).format("YYYY-MM-DD"),
        status: false,
        docSap: "",
        cabecera:"",
        pdfurl:"",
        clasedoc:""

    }
    retencion: any;
    indicadorRetencion: any;
    documentosOrdenados: any[] = [];
    protected readonly Config = Config;
    retencion1: any;
    retencion2: any;


    constructor(private service: ContabilizacionService, private loadingService: LoadingService,private sanitizer: DomSanitizer) {




    }

    ngOnDestroy(): void {
        if (this.datapdf) {
            URL.revokeObjectURL(this.datapdf as string);
        }
    }

    ngOnInit(): void {


        if(this.item!=undefined){

            if(this.item.tempdata!=null){

                this.data=this.item.tempdata.temp;
                this.datosUsuario=this.item.tempdata.datosUsuario;

                this.retencion1=this.item.tempdata.ret;
                this.listaRetenciones(this.retencion1);
                this.retencion2=this.item.tempdata.ret2;


                for (let i = 0; i < this.data.detalleArchivos.length; i += 3) {
                    this.documentosOrdenados.push(this.data.detalleArchivos.slice(i, i + 3))
                }
                this.data.detalleSap.forEach(value1 => {
                    /*this.datosUsuario.fechaContabilizacion = moment(value1.budat, "YYYYMMDD").format("YYYY-MM-DD")*/
                    this.datosUsuario.fechaBase = moment(value1.fecha_doc, "YYYYMMDD").format("YYYY-MM-DD")
                })
                this.datapdf=this.datosUsuario.pdfurl;

                this.loading = true;
            }
        }

    }
    arrayBufferToBase64(buffer: ArrayBuffer): string {
        let binary = '';
        const bytes = new Uint8Array(buffer);
        const len = bytes.byteLength;
        for (let i = 0; i < len; i++) {
            binary += String.fromCharCode(bytes[i]);
        }
        return window.btoa(binary);
    }


    ngAfterViewInit(): void {

        if(this.item.tempdata!=null){
        }else{
            this.loadingService.show()
            this.service.getDetalleComprobante(this.item.comprobante, this.item.idEmail, this.item.ruc, 'R1').subscribe(value => {
                this.data = value.data;
                for (let i = 0; i < value.data.detalleArchivos.length; i += 3) {
                    this.documentosOrdenados.push(value.data.detalleArchivos.slice(i, i + 3))
                }
                this.loading = true;
                this.data.detalleSap.forEach(value1 => {
                    /*this.datosUsuario.fechaContabilizacion = moment(value1.budat, "YYYYMMDD").format("YYYY-MM-DD")*/
                    this.datosUsuario.fechaBase = moment(value1.fecha_doc, "YYYYMMDD").format("YYYY-MM-DD")
                })
                if(this.data.detalleSap.length>0){
                    this.datosUsuario.cabecera=this.data.detalleSap[0]?.description
                }
                let claseDefecto=this.data.claseDocumentos.filter(aa=>aa.defecto=='X')
                this.datosUsuario.clasedoc=claseDefecto.length>0 ? claseDefecto[0].blart : ''
                if(this.data.detalleComprobante.length>0){
                    if(this.data.detalleComprobante[0].id_pdf!=0){
                        this.service.getDetalleArchivo(this.data.detalleComprobante[0].id_pdf).subscribe(value => {
                            const objectUrl = URL.createObjectURL(value);
                            this.datapdf = this.sanitizer.bypassSecurityTrustResourceUrl(objectUrl);
                        })
                    }
                }

                if(this.data.detalleComprobante.length>0){
                    let indi_ret = this.data.detalleComprobante[0].indicador_retencion;
                    let indi_tipo_ret = this.data.detalleComprobante[0].indicador_tipo_retencion;

                    if(indi_tipo_ret.length>0){
                        this.retencion1 = indi_tipo_ret;
                        this.listaRetenciones(indi_tipo_ret);
                    }
                    if(indi_ret.length>0){
                        this.retencion2 = indi_ret;
                    }



                }


                this.loadingService.hide();

            },error => {
                this.loadingService.hide();
            },() => {
                this.loadingService.hide();
            })
        }



    }
    sizes = {
        percentWithoutWildcards: {
            area1: 30,
            area2: 70,
        },
        percentWithWildcards: {
            area1: '*',
            area2: 20,
            area3: 10,
        },
        pixel: {
            area1: 120,
            area2: '*',
            area3: 160,
        },
    }
    dragEndPercentWithWildcards({ sizes }:any) {
        console.log(sizes)
        this.sizes.percentWithWildcards.area1 = sizes[0]
        this.sizes.percentWithWildcards.area2 = sizes[1]

    }
    datapdf:any;



    cambiarVistaTab(number: number) {

    }

    cargarAnticipos() {

    }

    listaRetenciones(value: string) {
        this.retencionesselected = this.retencioneslist.filter(a => a.indicador_tipo_retencion == value)
    }

    contabilizar() {
        console.log(this.data.detalleSap.flatMap(a => a.posiciones))


        let dataconta = this.data.detalleSap.flatMap(a => a.posiciones).map((value:any) => {
            const newvalue: any = {}
            newvalue.ID_EMAIL = value.id_email
            newvalue.PROCESO = value.tipdo
            newvalue.FACSUNAT = value.xblnr
            newvalue.BLART = value.blart;
            newvalue.FACSUNATREF = value.xblnr_ORIG
            newvalue.NRODOCEM = value.nro_DOCEM
            newvalue.EJEDOCEM = value.eje_DOCEM
            newvalue.POSDOCEM = value.pos_DOCEM
            newvalue.NRODOCHES = value.nro_DOCHES
            newvalue.POSDOCHES = value.pos_DOCHES
            newvalue.NROACTACONFTRANSP = ''
            newvalue.NROLIQCONTRATISTA = ''
            newvalue.EBELN = value.ebeln
            newvalue.BLDAT = value.bldat
            newvalue.BUDAT = moment(this.datosUsuario.fechaContabilizacion, 'YYYY-MM-DD').format("YYYYMMDD")
            newvalue.BUKRS = value.bukrs
            newvalue.WAERS = value.waers
            newvalue.RMWWR = value.rmwwr
            newvalue.WMWST1 = this.data.detalleComprobante[0].igv

            //campo nuevo 2-12-2024
            newvalue.WRBTR=(Number(this.data.detalleComprobante[0].monto) + Number(this.data.detalleComprobante[0].igv))

            newvalue.MWSKZ = String(value.mwskz).toUpperCase()
            newvalue.LIFNR = value.lifnr
            newvalue.WITHT = this.selectInput.nativeElement.value
            newvalue.WTWITHCD = this.selectInputret.nativeElement.value
            newvalue.ZFBDT = moment(this.datosUsuario.fechaBase, 'YYYY-MM-DD').format("YYYYMMDD")
            newvalue.ZTERM = this.data.detalleSap[0].zterm
            newvalue.BKTXT = this.datosUsuario.cabecera.length>250 ? this.datosUsuario.cabecera.substring(0,250):this.datosUsuario.cabecera
            newvalue.SHKZG = ''
            newvalue.HKONT = ''
            newvalue.KOSTL = ''
            newvalue.factura=this.item.comprobante
            newvalue.ruc=this.item.ruc
            newvalue.codigocompra="R1"
            newvalue.CLASE_DOC=this.datosUsuario.clasedoc
            return newvalue;
        })

        const archivosdata=this.data.detalleArchivos.filter(value => {

            return this.fileExtensions.includes(value.extension.toLowerCase())

        }).map(value => {
            return {
                ruta: value.ruta,
                nombre: value.nombre,
            }
        })

        const datacontabilizacion={
            payload:dataconta,
            anexos:archivosdata
        }
        console.log(datacontabilizacion)

        this.loadingService.show();
        this.service.contabilizar(datacontabilizacion).subscribe(value => {
            console.log(value)
            if (value.success) {
                alert(value.message)
                this.datosUsuario.docSap = value.data[0].belnr_FA
                this.item.contabilizado = true;
                this.datosUsuario.status = true;
                this.datosUsuario.pdfurl=this.datapdf
                this.item.tempdata = {
                    datosUsuario: this.datosUsuario,
                    temp: JSON.parse(JSON.stringify(this.data)),
                    ret:this.retencion1,
                    ret2:this.retencion2
                }
            } else {
                alert(value.message)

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

    sumarData(posiciones: Posicione[]) {
        return posiciones.reduce(function (sum: any, tax: any) {
            return sum + tax.valor_neto;
        }, 0).toFixed(2);

    }

    calcularTotalPosiciones() {

        return this.data.detalleSap.flatMap(a => a.posiciones).map(a => a.valor_neto).reduce((a, b) => a + b, 0).toFixed(2);
    }
}
