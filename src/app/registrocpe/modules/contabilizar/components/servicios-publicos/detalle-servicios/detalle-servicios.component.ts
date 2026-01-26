import {
  AfterViewInit,
  Component,
  ElementRef,
  Input,
  OnInit,
  ViewChild
} from '@angular/core';
import {
  ReporteContaFacturasUnaceModel,
  ReporteServiciosPublicosModel
} from "@root/registrocpe/modules/contabilizar/models/ReporteContaFacturasModel";
import {
  DetalleComprobanteContaModel,
  DetalleServicioPublicoContaModel,
  Posicione
} from "@root/registrocpe/modules/contabilizar/models/DetalleComprobanteContaModel";
import {
  DATOS_RET
} from "@root/registrocpe/modules/contabilizar/constants/datosrete";
import moment
  from "moment-timezone";
import {
  ContabilizacionService
} from "@root/registrocpe/modules/contabilizar/service/contabilizacion.service";
import {
  LoadingService
} from "@root/main/shared/services/loading/loading.service";
import {
  DomSanitizer
} from "@angular/platform-browser";
import {
  DialogService
} from "primeng/dynamicdialog";
import {
  ResponderCorreoComponent
} from "@root/registrocpe/modules/contabilizar/shared/components/responder-correo/responder-correo.component";
import {
  DatePipe,
  DecimalPipe,
  JsonPipe,
  NgClass,
  NgIf,
  NgStyle
} from "@angular/common";
import {
  FormsModule
} from "@angular/forms";
import {
  PreventDoubleClickDirective
} from "@root/registrocpe/shared/directives/prevent-double-click.directive";
import {
  FileItemComponent
} from "@root/registrocpe/modules/contabilizar/shared/components/file-item/file-item.component";
import {
  SafePdfPipe
} from "@root/registrocpe/shared/pipes/safe-pdf.pipe";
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
  CargarDocumentoComponent
} from "@root/configuracion/modules/entrenamiento/components/cargar-documento/cargar-documento.component";
import {
  DialogModule
} from "primeng/dialog";
import {
  SharedModule
} from "primeng/api";
import {
  Config
} from "@root/config";
import {
  DetalleServiciosPublicosModel
} from "@root/registrocpe/modules/contabilizar/models/DetalleServiciosPublicosModel";
import {
  DatosUsuarioUNACEM
} from "@root/registrocpe/modules/contabilizar/models/DatosUsuarioUNACEM";
import {
  DatosUsuarioServiciosPublicos
} from "@root/registrocpe/modules/contabilizar/models/DatosUsuarioServiciosPublicos";
@Component({
  selector: 'app-detalle-servicios',
  standalone: true,
  imports: [JsonPipe, NgClass, FormsModule, DecimalPipe, DatePipe, PreventDoubleClickDirective, FileItemComponent, SafePdfPipe, NgxTooltip, FechaHoraFormatPipe, AngularSplitModule, NgStyle, NgIf, CargarDocumentoComponent, DialogModule, SharedModule],
  providers: [LoadingService, ContabilizacionService,DialogService],
  templateUrl: './detalle-servicios.component.html',
  styleUrl: './detalle-servicios.component.scss'
})
export class DetalleServiciosComponent implements AfterViewInit,OnInit{
  @Input() item!: ReporteServiciosPublicosModel;
  data!: DetalleServicioPublicoContaModel;


  rechazoManual:boolean=false;

  @ViewChild("rechazo")
  rechazo!: ElementRef;

  fileExtensions = ['.pdf', '.xml', '.doc', '.docx', '.ppt', '.pptx', '.xls', '.xlsx'];


  //select
  @ViewChild("ret") selectInput!: ElementRef;

  @ViewChild("indiret") selectInputret!: ElementRef;


  retencioneslist = DATOS_RET;
  retencionesselected: any[] = []

  dataanticipos: any[] = [];

  loading: boolean = false;
  indexvista: number = 1;
  datosUsuario:DatosUsuarioServiciosPublicos = new DatosUsuarioServiciosPublicos();

  retencion: any;
  indicadorRetencion: any;
  documentosOrdenados: any[] = [];
  protected readonly Config = Config;
  retencion1: any;
  retencion2: any;



  constructor(private service: ContabilizacionService, private loadingService: LoadingService,private sanitizer: DomSanitizer, private dialog: DialogService) {


  }
  rechazar():void{

    let data=this.rechazo.nativeElement.value

    let dynamicDialogRef = this.dialog.open(ResponderCorreoComponent, {

      data: {
        para: this.data.email,
        asunto:this.data.asunto,
        idEmail: this.item.idEmail,
        ruc: this.datosUsuario.ruc,
        codComprobante: "14",
        comprobante: this.item.recibo,
        tipoRechazo: data
      },
      style: {
        maxHeight: '100%', background: 'white',
        width: '800px',padding:0
      },
      showHeader: true,
      closeOnEscape: true,
      closable: true,
      modal: true,
      baseZIndex: -1,
      dismissableMask: true,
      rtl: true,
    });
    let newVar = this.dialog.dialogComponentRefMap.get(dynamicDialogRef);
    // @ts-ignore
    newVar.changeDetectorRef.detectChanges();

    dynamicDialogRef.onClose.subscribe(value => {


      if(value){
        let newVar = this.dialog.dialogComponentRefMap.get(dynamicDialogRef);
        // @ts-ignore
        newVar.changeDetectorRef.detectChanges();

        this.datosUsuario.docSap = "";
        this.item.contabilizado = false;
        this.item.rechazada=true;
        this.datosUsuario.status = true;
        this.datosUsuario.pdfurl=this.datapdf
        this.item.tempdata = {
          datosUsuario: this.datosUsuario,
          temp: JSON.parse(JSON.stringify(this.data)),
          ret:this.retencion1,
          ret2:this.retencion2
        }
      }





    })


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
        this.datapdf=this.datosUsuario.pdfurl;
        this.loading = true;
      }
    }
  }



  ngOnDestroy(): void {
    if (this.datapdf) {
      URL.revokeObjectURL(this.datapdf as string);
    }
  }
  datapdf:any;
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
  visible_rechazo: boolean=false;



  dragEndPercentWithWildcards({ sizes }:any) {
    console.log(sizes)
    this.sizes.percentWithWildcards.area1 = sizes[0]
    this.sizes.percentWithWildcards.area2 = sizes[1]

  }

  ngAfterViewInit(): void {

    if(this.item.tempdata!=null){
    }else{
      this.loadingService.show()
      this.service.getDetalleServicioPublico(this.item.idEmail).subscribe(value => {
        this.data = value.data;
        for (let i = 0; i < value.data.detalleArchivos.length; i += 3) {
          this.documentosOrdenados.push(value.data.detalleArchivos.slice(i, i + 3))
        }
        this.loading = true;
        this.data.detalleSap.forEach(value1 => {
          this.datosUsuario.fechaBase = moment(value1.fecha_doc, "YYYYMMDD").format("YYYY-MM-DD")
        })
        if(this.data.detalleSap.length>0){
          this.datosUsuario.cabecera=this.data.detalleSap[0]?.description
        }
        let claseDefecto=this.data.claseDocumentos.filter(aa=>aa.defecto=='X')
        this.datosUsuario.clasedoc=claseDefecto.length>0 ? claseDefecto[0].blart : ''

        console.log(this.data.detalleComprobante)
        if(this.data.detalleComprobante.length>0){
          this.datosUsuario.comprobante=this.data.detalleComprobante[0].comprobante
          if(this.data.detalleComprobante[0].id_pdf!=0){
            this.service.getDetalleArchivo(this.data.detalleComprobante[0].id_pdf).subscribe(value => {
              const objectUrl = URL.createObjectURL(value)+'#view=FitH,top';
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
        console.log(error)
        this.loadingService.hide();
      },() => {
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
    console.log(this.data.detalleSap.flatMap(a => a.posiciones))


    let dataconta = this.data.detalleSap.flatMap(a => a.posiciones).map((value:any) => {
      console.log(value)

      //      "tor_ID": "00000000007000047285",
      //                         "nro_DOCEM": "",
      //                         "pos_DOCEM": "0000",
      //                         "xblnr_ORIG": "",
      //                         "wt_WITHCD": "27",
      //                         "eje_DOCEM": "0",
      //                         "pos_DOCHES": "0000000010",
      //                         "nro_DOCHES": "2000084279",
      //                         "tor_ITEM": ""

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
      newvalue.NROACTACONFTRANSP = value.liquidacion_transportista
      newvalue.TOR_ID=value.tor_ID
      newvalue.TOR_ITEM=value.tor_ITEM
      newvalue.NROLIQCONTRATISTA = value.liquidacion_contratista
      newvalue.EBELN = value.ebeln
      newvalue.BLDAT =  moment(this.datosUsuario.fechaEmision, 'YYYY-MM-DD').format("YYYYMMDD")
      newvalue.BUDAT = moment(this.datosUsuario.fechaContabilizacion, 'YYYY-MM-DD').format("YYYYMMDD")
      newvalue.BUKRS = value.bukrs
      newvalue.WAERS = value.waers
      newvalue.RMWWR = this.datosUsuario.importe
      newvalue.WMWST1 = this.datosUsuario.igv
      newvalue.MWSKZ = String(value.mwskz).toUpperCase()
      newvalue.LIFNR = value.lifnr
      newvalue.WITHT = ""
      newvalue.WTWITHCD = ""
      newvalue.ZFBDT = moment(this.datosUsuario.fechaBase, 'YYYY-MM-DD').format("YYYYMMDD")
      newvalue.ZTERM = "K000"
      newvalue.BKTXT = this.datosUsuario.cabecera.length>250 ? this.datosUsuario.cabecera.substring(0,250):this.datosUsuario.cabecera
      newvalue.SHKZG = ''
      newvalue.HKONT = ''
      newvalue.KOSTL = ''
      newvalue.factura=this.item.recibo
      newvalue.ruc=this.datosUsuario.ruc
      newvalue.codigocompra=value.blart
      newvalue.CLASE_DOC=this.datosUsuario.clasedoc

      newvalue.WRBTR=this.datosUsuario.importeTotal


      /*//campo nuevo 2-12-2024
      newvalue.WRBTR=this.data.detalleComprobante[0].monto*/


      return newvalue;
    })

    console.log(dataconta)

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

  calcularIgv() {
    console.log(this.datosUsuario)

    if(this.datosUsuario.importe==null){
        this.datosUsuario.importe=""
    }

    if(this.datosUsuario.importe!=''){
      let igv=Number(this.datosUsuario.importe)*0.18
      this.datosUsuario.igv=igv.toFixed(2)
    }else{
        this.datosUsuario.igv=""
    }



  }

  cargarDatos() {

    if(this.datosUsuario.importe=="" || this.datosUsuario.igv=="" || this.datosUsuario.fechaEmision=="" || this.datosUsuario.moneda=="" || this.datosUsuario.ruc=="" || this.datosUsuario.sociedad=="" || this.datosUsuario.tipoDocumento==""){
        alert("Debe completar todos los campos")
        return;
    }


    let payload:DetalleServiciosPublicosModel={
      importebase:this.datosUsuario.importe,
      igv:this.datosUsuario.igv,
      fechaEmision:moment(this.datosUsuario.fechaEmision).format("YYYYMMDD"),
      moneda:this.datosUsuario.moneda.trim(),
      ruc:this.datosUsuario.ruc.trim(),
      idEscenario:22,
      sociedad:this.datosUsuario.sociedad.trim(),
      recibo:this.datosUsuario.comprobante.trim(),
      tipoDocumento:this.datosUsuario.tipoDocumento
    }

    console.log(payload)
    this.loadingService.show()
    this.service.getDetalleServiciosPublicos(payload,this.item.idEmail).subscribe(value => {

      if(value.success){


        if(value.data.detalleSap.length==0){
            alert("No se encontraron datos")
            this.loadingService.hide()
            return;
        }

        if(value.data.detalleSap[0].posiciones.length>0){


          if(value.data.contabilizado){
            alert(value.data.mensaje)
            this.datosUsuario.status = true;
          }else{
            alert(value.data.detalleSap[0].posiciones[0]?.mensaje);
          }

          this.datosUsuario.cabecera=value.data.detalleSap[0].posiciones[0]?.t_breve_material
        }

        this.data.detalleSap=value.data.detalleSap
        this.data.retenciones=value.data.retenciones
      }
      this.loadingService.hide()

    },error => {
      this.loadingService.hide()
    },() => {
      this.loadingService.hide()
    })
  }
}
