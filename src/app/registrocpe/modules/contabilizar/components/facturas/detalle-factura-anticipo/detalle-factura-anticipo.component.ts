import {Component, ElementRef, Input, ViewChild} from '@angular/core';
import {AngularSplitModule} from "angular-split";
import {DialogModule} from "primeng/dialog";
import {FormsModule} from "@angular/forms";
import {SharedModule} from "primeng/api";
import {ReporteLiquidacionesModel} from "@root/registrocpe/modules/contabilizar/models/ReporteContaFacturasModel";
import {
  ComprobanteEntregasModel, ComprobanteSolAnticipo,
  DetalleComprobante,
  DetalleComprobanteFB60ContaModel
} from "@root/registrocpe/modules/contabilizar/models/DetalleComprobanteContaModel";
import {
  ContabilizarFB60Model,
  generateBuild
} from "@root/registrocpe/modules/contabilizar/models/ContabilizarFB60Model";
import {DATOS_RET} from "@root/registrocpe/modules/contabilizar/constants/datosrete";
import moment from "moment-timezone";
import {ContabilizacionService} from "@root/registrocpe/modules/contabilizar/service/contabilizacion.service";
import {LoadingService} from "@root/main/shared/services/loading/loading.service";
import {DomSanitizer} from "@angular/platform-browser";
import {DialogService} from "primeng/dynamicdialog";
import {
  ModalBusquedaComponent
} from "@root/registrocpe/modules/contabilizar/shared/components/modal-busqueda/modal-busqueda.component";
import {Config} from '@root/config';
import {PreventDoubleClickDirective} from "@root/registrocpe/shared/directives/prevent-double-click.directive";
import {NgClass} from "@angular/common";

@Component({
  selector: 'app-detalle-factura-anticipo',
  standalone: true,
  imports: [FormsModule, AngularSplitModule, DialogModule, SharedModule, PreventDoubleClickDirective, NgClass],
  providers: [LoadingService, ContabilizacionService, DialogService],
  templateUrl: './detalle-factura-anticipo.component.html',
  styleUrl: './detalle-factura-anticipo.component.scss'
})
export class DetalleFacturaAnticipoComponent {
  @Input() item!: ReporteLiquidacionesModel;
  data!: ComprobanteEntregasModel;


  @ViewChild("rechazo") rechazo!: ElementRef;

  fileExtensions = ['.pdf', '.xml', '.doc', '.docx', '.ppt', '.pptx', '.xls', '.xlsx'];


  detalle_sap: ContabilizarFB60Model[] = [generateBuild("1"), generateBuild("2")];


  retencioneslist = DATOS_RET;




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
        this.listaRetenciones(this.retencion1, this.item.tempdata);
        this.retencion2 = this.item.tempdata.ret2;
        this.detalle_sap = this.item.tempdata.detalle_sap;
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
      this.service.getDetalleComprobanteAnticipo(this.item.id).subscribe(value => {
        console.log(value)
        this.data = value.data;




        this.loading = true;

        let claseDefecto = this.data.clase_doc.filter(aa => aa.defecto == 'X')
        this.datosUsuario.clasedoc = claseDefecto.length > 0 ? claseDefecto[0].blart : ''




        this.data.comprobantes.forEach(item=>{
          item.condicion_pago="C000";


          let detalleCuerpo = this.detalle_sap.map(value=>{

            const cuerpo: any = {}
            cuerpo.ITEMNO_ACC=value.posicion;
            cuerpo.BSCHL=value.debehaber
            if(value.debehaber=="40"){
              cuerpo.GL_ACCOUNT=item.cuenta_mayor;
              cuerpo.COSTCENTER=item.ceco;
              cuerpo.WBS_ELEMENT=item.pep;
              cuerpo.ORDERID=item.orden;

            }else{
              cuerpo.PMNTTRMS=item.condicion_pago;
              cuerpo.GL_ACCOUNT="4212000010";
              cuerpo.PMNT_BLOCK='A';
              cuerpo.BLINE_DATE=moment(this.datosUsuario.fechaBase, 'YYYY-MM-DD').format("YYYYMMDD")
            }
            cuerpo.TAX_CODE="C0"
            cuerpo.ITEM_TEXT=item.texto_cabecera;
            cuerpo.QUANTITY=0;
            cuerpo.CURRENCY= item.moneda;
            cuerpo.AMT_DOCCUR=(Number(item.importe_total)- Number(item.igv)).toFixed(2);
            return cuerpo;
          });
          item.posiciones= detalleCuerpo;



        })






        this.loadingService.hide();

      }, error => {
        this.loadingService.hide();
      }, () => {
        this.loadingService.hide();
      })
    }


  }


  listaRetenciones(value: string, item: ComprobanteSolAnticipo) {
    item.retencionList = this.retencioneslist.filter(a => a.indicador_tipo_retencion == value)
  }

  contabilizar(item: ComprobanteSolAnticipo) {



    const cabecera: any = {}
    cabecera.ID_EMAIL = item.id
    cabecera.RUC_PROV =item.ruc
    cabecera.COMP_CODE="PE10"
    cabecera.DOC_DATE= moment(item.fecha_emision, 'DD/MM/YYYY').format("YYYYMMDD")
    cabecera.PSTNG_DATE = moment(item.fecha_contabilizacion, 'YYYY-MM-DD').format("YYYYMMDD")
    cabecera.TRANS_DATE= moment(item.fecha_contabilizacion, 'YYYY-MM-DD').format("YYYYMMDD")
    cabecera.HEADER_TXT= item.texto_cabecera.length > 250 ? item.texto_cabecera.substring(0, 250) : item.texto_cabecera
    cabecera.FISC_YEAR= moment(item.fecha_contabilizacion, 'YYYY-MM-DD').format("YYYY")
    cabecera.FIS_PERIOD= moment(item.fecha_contabilizacion, 'YYYY-MM-DD').format("MM")
    cabecera.DOC_TYPE = item.clase_doc
    cabecera.REF_DOC_NO=item.tipo+"-"+item.comprobante
    cabecera.WMWST = item.igv
    cabecera.WRBTR = (Number(item.importe_total)- Number(item.igv)).toFixed(2)

    cabecera.WT_TYPE = "RP"
    cabecera.WT_CODE = "00"

    cabecera.factura = item.comprobante
    cabecera.ruc = item.ruc
    cabecera.codigocompra = 1
    cabecera.CLASE_DOC = item.clase_doc





    let detalleCuerpo = this.detalle_sap.map(value=>{

      const cuerpo: any = {}
      cuerpo.ITEMNO_ACC=value.posicion;
      cuerpo.BSCHL=value.debehaber
      if(value.debehaber=="40"){
        cuerpo.GL_ACCOUNT=item.cuenta_mayor;
        cuerpo.COSTCENTER=item.ceco;
        cuerpo.WBS_ELEMENT=item.pep;
        cuerpo.ORDERID=item.orden;

      }else{
        cuerpo.PMNTTRMS=item.condicion_pago;
        cuerpo.GL_ACCOUNT="4212000010";
        cuerpo.PMNT_BLOCK='A';
        cuerpo.BLINE_DATE=moment(this.datosUsuario.fechaBase, 'YYYY-MM-DD').format("YYYYMMDD")
      }
      cuerpo.TAX_CODE="C0"
      cuerpo.ITEM_TEXT=item.texto_cabecera;
      cuerpo.QUANTITY=0;
      cuerpo.CURRENCY= item.moneda;
      cuerpo.AMT_DOCCUR=(Number(item.importe_total)- Number(item.igv)).toFixed(2);

      return cuerpo;
    });

    console.log(cabecera)
    console.log(detalleCuerpo)



  /*  const archivosdata = this.data.detalleArchivos.filter(value => {

      return this.fileExtensions.includes(value.extension.toLowerCase())

    }).map(value => {
      return {
        etiqueta: value.etiqueta, url: Config.API_URL + '/bandeja/archivo/' + value.id,
      }
    })*/

    const archivoData={
      etiqueta:"FACTURA", url: Config.API_URL + '/bandeja/archivo/' + item.id+"/manual"
    }

    const archivoDataEntregaLiquidacion={
      etiqueta:"Liquidación", url: "http://localhost:8082/rendicion-gastos/api/public/archivopdf/"+this.item.codigo_entrega
    }

    const datacontabilizacion = {
      payload_cabecera: cabecera, anexos: [archivoData,archivoDataEntregaLiquidacion],payload_cuerpo:detalleCuerpo
    }
    console.log(datacontabilizacion)

    this.loadingService.show();
    this.service.contabilizarFB60Ant(datacontabilizacion).subscribe(value => {
      console.log(value)
      if (value.success) {
        alert(value.message)
        this.datosUsuario.docSap = value.data[0].ebelnr;
        item.doc_sap=value.data[0].ebelnr;
        item.contabilizado = true;
        item.status = true;
        this.datosUsuario.pdfurl = this.datapdf
        this.item.tempdata = {
          datosUsuario: this.datosUsuario,
          temp: JSON.parse(JSON.stringify(this.data)),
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

  openModal(data: any[], item: any, field: string) {
    this.dialog.open(ModalBusquedaComponent, {

      data: data,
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
    }).onClose.subscribe((value: any[]) => {

      if (value.length > 0) {
        console.log(value[0].value)
        item[field] = value[0].value;

      }


    })
  }

/*  cargarTabla(tabla: string, item: any, field: string) {
    if (!this.datosUsuario.status) {
      let datosTabla = this.data.listaDatos.filter(a => a.tabla == tabla).flatMap(a => a.datos);
      this.openModal(datosTabla, item, field);
    }

  }*/

  togleRow(item: ComprobanteSolAnticipo) {
    item.open=!item.open
  }


  cargarTabla(tabla:string,item:any,field:string){
    if(!this.datosUsuario.status){
      let datosTabla=this.data.listaDatos.filter(a=>a.tabla==tabla).flatMap(a=>a.datos);
      this.openModal(datosTabla,item,field);
    }

  }
}
