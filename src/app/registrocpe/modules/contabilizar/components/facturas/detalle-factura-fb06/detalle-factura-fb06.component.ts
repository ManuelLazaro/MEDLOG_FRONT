import {Component, ElementRef, Input, ViewChild} from '@angular/core';
import {
  DetalleComprobante,
  DetalleComprobanteContaModel,
  DetalleComprobanteFB60ContaModel
} from "@root/registrocpe/modules/contabilizar/models/DetalleComprobanteContaModel";
import {ReporteContaFacturasModel} from "@root/registrocpe/modules/contabilizar/models/ReporteContaFacturasModel";
import {ContabilizacionService} from "@root/registrocpe/modules/contabilizar/service/contabilizacion.service";
import {DatePipe, DecimalPipe, NgClass, NgStyle} from "@angular/common";
import {Config} from "@root/config";
import {FormsModule} from "@angular/forms";
import {PreventDoubleClickDirective} from "@root/registrocpe/shared/directives/prevent-double-click.directive";
import {
  FileItemComponent
} from "@root/registrocpe/modules/contabilizar/shared/components/file-item/file-item.component";
import {DATOS_RET} from "@root/registrocpe/modules/contabilizar/constants/datosrete";
import moment from "moment-timezone";
import {LoadingService} from "@root/main/shared/services/loading/loading.service";
import {AngularSplitModule} from "angular-split";
import {DomSanitizer} from "@angular/platform-browser";
import {DialogModule} from "primeng/dialog";
import {SharedModule} from "primeng/api";
import {DialogService} from "primeng/dynamicdialog";
import {
  ContabilizarFB60Model,
  generateBuild
} from "@root/registrocpe/modules/contabilizar/models/ContabilizarFB60Model";
import {
  ModalBusquedaComponent, TableConfig
} from "@root/registrocpe/modules/contabilizar/shared/components/modal-busqueda/modal-busqueda.component";

@Component({
  selector: 'app-detalle-factura-fb06',
  standalone: true,
  imports: [NgClass, FormsModule, DecimalPipe, DatePipe, PreventDoubleClickDirective, FileItemComponent, AngularSplitModule, NgStyle, DialogModule, SharedModule],
  providers: [LoadingService, ContabilizacionService, DialogService],
  templateUrl: './detalle-factura-fb06.component.html',
  styleUrl: './detalle-factura-fb06.component.scss'
})
export class DetalleFacturaFb06Component {
  @Input() item!: ReporteContaFacturasModel;
  data!: DetalleComprobanteFB60ContaModel;


  @ViewChild("rechazo") rechazo!: ElementRef;

  fileExtensions = ['.pdf', '.xml', '.doc', '.docx', '.ppt', '.pptx', '.xls', '.xlsx'];


  detalle_sap: ContabilizarFB60Model[] = [generateBuild("1"), generateBuild("2")];


  retencioneslist = DATOS_RET;

  @ViewChild("ret") selectInput!: ElementRef;

  @ViewChild("indiret") selectInputret!: ElementRef;



  retencionesselected: any[] = []

  dataanticipos: any[] = [];

  loading: boolean = false;
  indexvista: number = 1;
  datosUsuario: {
    fechaContabilizacion: any,
    status: boolean,
    docSap: string,
    fechaBase: any,
    cabecera: string,
    pdfurl: string,
    clasedoc: string,
    condicionPago: string
  } = {
    fechaContabilizacion: moment(new Date().toLocaleString("en-CA", {
      year: 'numeric', month: '2-digit', day: '2-digit', timeZone: "America/lima"
    })).format("YYYY-MM-DD"), fechaBase: moment(new Date().toLocaleString("en-CA", {
      year: 'numeric', month: '2-digit', day: '2-digit', timeZone: "America/lima"
    })).format("YYYY-MM-DD"), status: false, docSap: "", cabecera: "", pdfurl: "", clasedoc: "", condicionPago: ""

  }
  retencion: any;
  indicadorRetencion: any;
  documentosOrdenados: any[] = [];
  retencion1: any;
  retencion2: any;
  datapdf: any;
  sizes = {
    percentWithoutWildcards: {
      area1: 30, area2: 70,
    }, percentWithWildcards: {
      area1: '*', area2: 20, area3: 10,
    }, pixel: {
      area1: 120, area2: '*', area3: 160,
    },
  }
  visible_rechazo: boolean = false;
  protected readonly Config = Config;

  constructor(private service: ContabilizacionService, private loadingService: LoadingService, private sanitizer: DomSanitizer, private dialog: DialogService) {
  }

  ngOnInit(): void {
    if (this.item != undefined) {
      if (this.item.tempdata != null) {
        this.data = this.item.tempdata.temp;
        this.datosUsuario = this.item.tempdata.datosUsuario;
        this.retencion1 = this.item.tempdata.ret;
        this.listaRetenciones(this.retencion1);
        this.retencion2 = this.item.tempdata.ret2;
        this.detalle_sap = this.item.tempdata.detalle_sap;
        for (let i = 0; i < this.data.detalleArchivos.length; i += 3) {
          this.documentosOrdenados.push(this.data.detalleArchivos.slice(i, i + 3))
        }
        this.datapdf = this.datosUsuario.pdfurl;
        this.loading = true;
      }
    }

  }

  ngOnDestroy(): void {
    if (this.datapdf) {
      URL.revokeObjectURL(this.datapdf as string);
    }
  }

  dragEndPercentWithWildcards({sizes}: any) {
    console.log(sizes)
    this.sizes.percentWithWildcards.area1 = sizes[0]
    this.sizes.percentWithWildcards.area2 = sizes[1]

  }

  ngAfterViewInit(): void {

    if (this.item.tempdata != null) {
    } else {
      this.loadingService.show()
      this.service.getDetalleComprobanteFB60(this.item.comprobante, this.item.idEmail, this.item.ruc, this.item.codComprobante, this.item.manual).subscribe(value => {
        console.log(value)
        this.data = value.data;
        for (let i = 0; i < value.data.detalleArchivos.length; i += 3) {
          this.documentosOrdenados.push(value.data.detalleArchivos.slice(i, i + 3))
        }
        this.loading = true;
        this.data.detalleSap.forEach(value1 => {
          this.datosUsuario.fechaBase = moment(value1.fecha_doc, "YYYYMMDD").format("YYYY-MM-DD")
        })
        if (this.data.detalleSap.length > 0) {
          this.datosUsuario.cabecera = this.data.detalleSap[0]?.description
        } else {
          this.datosUsuario.cabecera = this.data.detalleComprobante[0]?.cabecera;
        }
        let claseDefecto = this.data.claseDocumentos.filter(aa => aa.defecto == 'X')
        this.datosUsuario.clasedoc = claseDefecto.length > 0 ? claseDefecto[0].blart : ''

        if (this.data.detalleComprobante.length > 0) {
          if (this.data.detalleComprobante[0].id_pdf != 0) {

            if (this.item.manual == 'X') {
              this.service.getDetalleArchivoManual(this.data.detalleComprobante[0].id_pdf).subscribe(value => {
                const objectUrl = URL.createObjectURL(value) + '#view=FitH,top';
                this.datapdf = this.sanitizer.bypassSecurityTrustResourceUrl(objectUrl);
              })
            } else {
              this.service.getDetalleArchivo(this.data.detalleComprobante[0].id_pdf).subscribe(value => {
                const objectUrl = URL.createObjectURL(value) + '#view=FitH,top';
                this.datapdf = this.sanitizer.bypassSecurityTrustResourceUrl(objectUrl);
              })
            }


          }
        }
        if (this.data.detalleComprobante.length > 0) {
          let indi_ret = this.data.detalleComprobante[0].indicador_retencion;
          let indi_tipo_ret = this.data.detalleComprobante[0].indicador_tipo_retencion;

          if (indi_tipo_ret.length > 0) {
            this.retencion1 = indi_tipo_ret;
            this.listaRetenciones(indi_tipo_ret);
          }
          if (indi_ret.length > 0) {
            this.retencion2 = indi_ret;
          }

        }


        this.loadingService.hide();

      }, error => {
        this.loadingService.hide();
      }, () => {
        this.loadingService.hide();
      })
    }


  }


  listaRetenciones(value: string) {
    this.retencionesselected = this.retencioneslist.filter(a => a.indicador_tipo_retencion == value)
  }

  contabilizar() {



    let dataCabecera = this.data.detalleComprobante.map((value: DetalleComprobante,index:number) => {



      if(index==0){
        const newvalue: any = {}
        newvalue.ID_EMAIL = this.data.detalleArchivos[0].id_email
        newvalue.RUC_PROV =value.ruc
        newvalue.COMP_CODE=this.item.abbreviation
        newvalue.DOC_DATE= moment(this.item.emisionDate, 'YYYY-MM-DDTHH:mm').format("YYYYMMDD")
        newvalue.PSTNG_DATE = moment(this.datosUsuario.fechaContabilizacion, 'YYYY-MM-DD').format("YYYYMMDD")
        newvalue.TRANS_DATE= moment(this.datosUsuario.fechaContabilizacion, 'YYYY-MM-DD').format("YYYYMMDD")
        newvalue.HEADER_TXT= this.datosUsuario.cabecera.length > 250 ? this.datosUsuario.cabecera.substring(0, 250) : this.datosUsuario.cabecera
        newvalue.FISC_YEAR= moment(this.datosUsuario.fechaContabilizacion, 'YYYY-MM-DD').format("YYYY")
        newvalue.FIS_PERIOD= moment(this.datosUsuario.fechaContabilizacion, 'YYYY-MM-DD').format("MM")
        newvalue.DOC_TYPE = this.datosUsuario.clasedoc
        newvalue.REF_DOC_NO=this.item.codComprobante+'-'+this.item.comprobante
        newvalue.WMWST = this.data.detalleComprobante[0].igv
        newvalue.WRBTR = this.data.detalleComprobante[0].monto

        newvalue.WT_TYPE = this.selectInput.nativeElement.value
        newvalue.WT_CODE = this.selectInputret.nativeElement.value

        newvalue.factura = this.item.comprobante
        newvalue.ruc = this.item.ruc
        newvalue.codigocompra = this.item.codComprobante
        newvalue.CLASE_DOC = this.datosUsuario.clasedoc
        return newvalue;
      }
      return null;
    }).filter(a=>a!=null)[0]

    let detalleCuerpo = this.detalle_sap.map(value=>{

      const item: any = {}
      item.ITEMNO_ACC=value.posicion;
      item.BSCHL=value.debehaber
      item.GL_ACCOUNT=value.cuenta_mayor;
      item.TAX_CODE=value.impuesto
      item.COSTCENTER=value.centro_coste;
      item.PMNTTRMS=this.datosUsuario.condicionPago;
      item.PMNT_BLOCK='A';
      item.ITEM_TEXT=value.texto;
      item.QUANTITY=0;
      item.CURRENCY=this.data.detalleComprobante[0]?.currency;
      item.AMT_DOCCUR=value.importe;
      item.BLINE_DATE=moment(this.datosUsuario.fechaBase, 'YYYY-MM-DD').format("YYYYMMDD")
      return item;
    });



    const archivosdata = this.data.detalleArchivos.filter(value => {

      return this.fileExtensions.includes(value.extension.toLowerCase())

    }).map(value => {
      return {
        etiqueta: value.etiqueta, url: Config.API_URL + '/bandeja/archivo/' + value.id,
      }
    })

    const datacontabilizacion = {
      payload_cabecera: dataCabecera, anexos: archivosdata,payload_cuerpo:detalleCuerpo
    }
    console.log(datacontabilizacion)

    this.loadingService.show();
    this.service.contabilizarFB60(datacontabilizacion).subscribe(value => {
      console.log(value)
      if (value.success) {
        alert(value.message)
        this.datosUsuario.docSap = value.data[0].ebelnr;
        this.item.contabilizado = true;
        this.datosUsuario.status = true;
        this.datosUsuario.pdfurl = this.datapdf
        this.item.tempdata = {
          datosUsuario: this.datosUsuario,
          temp: JSON.parse(JSON.stringify(this.data)),
          ret: this.retencion1,
          ret2: this.retencion2,
          detalle_sap: JSON.parse(JSON.stringify(this.detalle_sap))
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

  openModal(data:any[],item:any,field:string,table:any[]){
    return this.dialog.open(ModalBusquedaComponent, {

      data: {
        data:data,
        table:table
      },
      style: {
        maxHeight: '100%', width: '800px'
      },
      showHeader: false,
      closeOnEscape: true,
      closable: true,
      modal: true,
      baseZIndex: 999999999999999,
      dismissableMask: true,
      rtl: true,
    })
  }

  cargarTabla(tabla:string,item:any,field:string){

    let table=[
      {
      field: 'value', label: 'value'
    },
      {
      field: 'label', label: 'label'
      }
    ]


    if(!this.datosUsuario.status){
      let datosTabla=this.data.listaDatos.filter(a=>a.tabla==tabla).flatMap(a=>a.datos);
      this.openModal(datosTabla,item,field,table).onClose.subscribe((value:any[]) => {

        if(value.length>0){
          console.log(value[0].value)
          item[field]=value[0].value;

        }


      })
    }

  }


  abrirModalModelos(tabla:string,item:any,field:string){

    let table:TableConfig[]=[
      {
        field: 'cuenta', label: 'Cuenta',selected:false
      },
      {
        field: 'ceco', label: 'ceco',selected:false
      },
      {
        field: 'label', label: 'Modelo',selected:false
      }
    ]

    if(!this.datosUsuario.status){
      let datosTabla=this.data.listaDatos.filter(a=>a.tabla==tabla).flatMap(a=>a.datos).filter(item=>item!=null && true)
        .map((item:any)=>{
          console.log(item)
          return {
            cuenta:String(item.value).split("$")[1],
            ceco:String(item.value).split("$")[0],
            label:item.label}
        })



      this.openModal(datosTabla,'',field,table).onClose.subscribe((value:any[]) => {

        if(value.length>0){
          console.log(value)
          this.detalle_sap.forEach(item1=>{
            if(item1.debehaber=='31'){
              item1['centro_coste'] = value[0].ceco;
              item1['cuenta_mayor'] = value[0].cuenta;
            }
          })
        }


      })
    }
  }



  guardarModelo(value: string) {

    let modelo = this.detalle_sap.map(item1=>{
      if(item1.debehaber=='31'){
       let ceco= item1['centro_coste']
        let cuenta = item1['cuenta_mayor']

        return {
         ceco:ceco,
          cuenta:cuenta,
        }

      }
      return null;
    }).filter(a=>a!=null);

    if(modelo.length>0){

      //dialog to put the name of the model
      let name = prompt("Ingrese el nombre del modelo");

      let payload ={
        ceco:modelo[0]?.ceco,
        ruc:this.item.ruc,
        cuenta:modelo[0]?.cuenta,
        modelo:name

      }
      this.loadingService.show()
      this.service.crearModelo(payload).subscribe(value1 => {

        alert(value1.message)
        this.loadingService.hide()

        this.service.cargarModelo(this.item.ruc).subscribe(value2 => {

          this.data.listaDatos.forEach(value3 => {



            if(value3.tabla=='MODELOS'){

              if(value2.data.length>0){
                value3.datos=value2.data[0].datos;
              }


            }


          })



          console.log(value2)
        })

      },error => {
        this.loadingService.hide()
      },() => {
        this.loadingService.hide()
      })




    }



  }
}
