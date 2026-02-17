import {AfterViewInit, Component, ElementRef, Input, OnDestroy, ViewChild} from '@angular/core';
import {AngularSplitModule} from "angular-split";
import {DatePipe, DecimalPipe, JsonPipe, NgClass, NgForOf, NgStyle, NgIf} from "@angular/common";
import {DialogModule} from "primeng/dialog";
import {
    FileItemComponent
} from "@root/registrocpe/modules/contabilizar/shared/components/file-item/file-item.component";
import {PaginatorModule} from "primeng/paginator";
import {PreventDoubleClickDirective} from "@root/registrocpe/shared/directives/prevent-double-click.directive";
import {SharedModule} from "primeng/api";
import {Subscription} from "rxjs";
import {
  ReporteContaFacturasModel,
  ReporteSolAnticipoModel
} from "@root/registrocpe/modules/contabilizar/models/ReporteContaFacturasModel";
import {
  DetalleComprobante,
  DetalleComprobanteFB60ContaModel, DetalleSolAnticipoModel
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
import {FormsModule} from "@angular/forms";
import { Config } from '@root/config';
import {SafePdfPipe} from "@root/registrocpe/shared/pipes/safe-pdf.pipe";

@Component({
  selector: 'app-solicitud-anticipo',
  standalone: true,
  imports: [NgClass, FormsModule, DecimalPipe, DatePipe, PreventDoubleClickDirective, FileItemComponent, AngularSplitModule, NgStyle, DialogModule, SharedModule, NgForOf, JsonPipe, NgIf, SafePdfPipe],
  providers: [LoadingService, ContabilizacionService, DialogService],
  templateUrl: './solicitud-anticipo.component.html',
  styleUrl: './solicitud-anticipo.component.scss'
})
export class SolicitudAnticipoComponent implements AfterViewInit, OnDestroy{
  @Input() item!: ReporteSolAnticipoModel;
  data!: DetalleSolAnticipoModel;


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

  // Suscripción a actualizaciones automáticas
  private actualizacionSubscription!: Subscription;

  constructor(private service: ContabilizacionService, private loadingService: LoadingService, private sanitizer: DomSanitizer, private dialog: DialogService) {
  }

  ngOnInit(): void {
    // Suscribirse a actualizaciones automáticas
    this.actualizacionSubscription = this.service.onActualizarDatos$.subscribe(evento => {
      if (evento.tipo === 'solanticipo' && evento.datos.id === this.item.id) {
        console.log('Actualización automática recibida:', evento);
        // Aquí puedes actualizar los datos locales o recargar la información
        this.actualizarDatosLocales(evento.datos);
      }
    });

    if (this.item != undefined) {
      if (this.item.tempdata != null) {
        this.data = this.item.tempdata.temp;
        this.datosUsuario = this.item.tempdata.datosUsuario;
        this.datapdf = this.datosUsuario.pdfurl;
        this.loading = true;
      }
    }
  }

  ngOnDestroy(): void {
    // Limpiar suscripción a actualizaciones automáticas
    if (this.actualizacionSubscription) {
      this.actualizacionSubscription.unsubscribe();
    }
    
    if (this.datapdf) {
      URL.revokeObjectURL(this.datapdf as string);
    }
  }

  // Método para manejar actualizaciones automáticas de datos
  private actualizarDatosLocales(datos: any): void {
    // Actualizar el estado de contabilización si viene en la respuesta
    if (datos.resultado && datos.resultado.length > 0) {
      this.item.contabilizado = true;
      this.datosUsuario.status = true;
      this.datosUsuario.docSap = datos.resultado[0].ebelnr || '';
      
      // Mostrar notificación al usuario
      console.log('Datos actualizados automáticamente:', datos.resultado);
    }
    
    // Opcional: Recargar los datos completos si es necesario
    if (datos.payload && this.data) {
      // Actualizar datos locales con la información del payload
      Object.assign(this.data, datos.payload);
    }
  }

  ngAfterViewInit(): void {

    if (this.item.tempdata != null) {
    } else {
      this.loadingService.show()
      this.service.getDetalleSolAnticipo(this.item.id).subscribe(value => {
        console.log(value)
        this.data = value.data;
        this.data.cabecera.clase_documento='KL';
        this.data.cabecera.indicador='A';
        this.data.cabecera.fecha_contabilizacion=moment(new Date().toLocaleString("en-CA", {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          timeZone: "America/lima"
        })).format("YYYY-MM-DD");
        this.data.cabecera.fecha_documento=moment(new Date().toLocaleString("en-CA", {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          timeZone: "America/lima"
        })).format("YYYY-MM-DD");
        this.data.cabecera.mes=moment(new Date().toLocaleString("en-CA", {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          timeZone: "America/lima"
        })).format("M")

        this.data.posiciones.forEach(value1 => {

          value1.clave_bloqueo_pago="A";
          value1.via_pago='B';
          value1.fecha_base= moment(new Date().toLocaleString("en-CA", {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            timeZone: "America/lima"
          })).format("YYYY-MM-DD")


        })

        this.loading = true;
        this.loadingService.hide();

      }, error => {
        this.loadingService.hide();
      }, () => {
        this.loadingService.hide();
      })
    }


  }

  clasedoc:any[]=[
    { "value": "AA", "label": "Contabiliz.act.fijos" },
    { "value": "AB", "label": "GL: COMPENSACIONES" },
    { "value": "AD", "label": "Periodificac.activa" },
    { "value": "AF", "label": "AF: AMORTIZACIÓN" },
    { "value": "AN", "label": "Contab.activos netos" },
    { "value": "AP", "label": "Cont.act.fj.periód." },
    { "value": "C0", "label": "CO:  TASAS" },
    { "value": "CH", "label": "Liquidac.contract." },
    { "value": "CO", "label": "Contabilización CO" },
    { "value": "CS", "label": "CS: LIQ SERVICIOS" },
    { "value": "CV", "label": "SLD INICIAL TC VENTA" },
    { "value": "DA", "label": "Documento de cliente" },
    { "value": "DG", "label": "AR: NOTAS CREDITOS" },
    { "value": "DL", "label": "AR: ANTIC POR COBRAR" },
    { "value": "DR", "label": "AR: FACTURAS" },
    { "value": "DV", "label": "AR: DETRACCION" },
    { "value": "DZ", "label": "Pago de deudor" },
    { "value": "EB", "label": "Extracto Bancario" },
    { "value": "ER", "label": "Gast.viaje manuales" },
    { "value": "EU", "label": "Dif.redondeo euro." },
    { "value": "EX", "label": "Número externo" },
    { "value": "HR", "label": "HR: PLANILLAS Y OTRO" },
    { "value": "K1", "label": "AP: ERC GAP" },
    { "value": "K2", "label": "AP: CRET 2DA SERIE" },
    { "value": "K3", "label": "AP: FF GAP" },
    { "value": "K4", "label": "AP: COMP GAP ERC/FF" },
    { "value": "KA", "label": "AP: OT CTAS PAGAR" },
    { "value": "KB", "label": "AP: PAG IGV NDOM" },
    { "value": "KD", "label": "AP: DETRACCION" },
    { "value": "KG", "label": "Abono acreedor" },
    { "value": "KL", "label": "AP: ANTICI POR PAGAR" },
    { "value": "KN", "label": "Proveedores netos" },
    { "value": "KP", "label": "Mantenimiento cuenta" },
    { "value": "KR", "label": "AP: Factura acreedor" },
    { "value": "KS", "label": "AP: Solicit.Anticipo" },
    { "value": "KT", "label": "AP: Percepcion" },
    { "value": "KZ", "label": "Pago de acreedor" },
    { "value": "LQ", "label": "CO: LIQ COSTOS" },
    { "value": "M1", "label": "Diario MCA" },
    { "value": "M2", "label": "Cambio de moneda" },
    { "value": "M3", "label": "Especificación PyG" },
    { "value": "M4", "label": "Traslado PyG" },
    { "value": "M5", "label": "Transformación PyG" },
    { "value": "M6", "label": "Valor.mon.extranjera" },
    { "value": "M7", "label": "MAR & revaloración" },
    { "value": "M8", "label": "Corrección IFX" },
    { "value": "M9", "label": "Anulación" },
    { "value": "MD", "label": "Transferencia datos" },
    { "value": "ML", "label": "ML: LIQ MAT LEDGER" },
    { "value": "PM", "label": "PM: LIQ MANTENIMIENT" },
    { "value": "PP", "label": "PP: LIQ PRODUCCIÓN" },
    { "value": "PR", "label": "CO: MODIF. PRECIO" },
    { "value": "PS", "label": "PS: LIQ PRODUCCIÓN" },
    { "value": "RA", "label": "Liq.nota créd.sub." },
    { "value": "RB", "label": "SD: BOLETA DE VENTA" },
    { "value": "RD", "label": "SD: NOTA DE DEBITO" },
    { "value": "RE", "label": "AP:  CONSIGNACIÓN" },
    { "value": "RG", "label": "SD: NOTA DE CREDITO" },
    { "value": "RI", "label": "SD: DOC INTERNO" },
    { "value": "RN", "label": "SD: REALIZ INGRESOS" },
    { "value": "RV", "label": "SD: FACTURA" },
    { "value": "S1", "label": "GL:  SOLO TRIBUTARIO" },
    { "value": "S2", "label": "GL:  SOLO FINANCIERO" },
    { "value": "S3", "label": "GL:  SOBREGIRO BANC" },
    { "value": "S4", "label": "GL:  CP y LP" },
    { "value": "SA", "label": "GL:  AJUSTES" },
    { "value": "SB", "label": "GL: PROVISIONES" },
    { "value": "SC", "label": "Transf.PyG a balance" },
    { "value": "SE", "label": "Contab.inventario" },
    { "value": "SK", "label": "GL: CAJA" },
    { "value": "SU", "label": "Multisoc/Compensac." },
    { "value": "SV", "label": "GL: DIF CAMBIO" },
    { "value": "T0", "label": "TR: COB REG ING CAJA" },
    { "value": "T1", "label": "TR: COB ABONO EN CTA" },
    { "value": "T2", "label": "TR: COB CHQ EN CTA" },
    { "value": "T3", "label": "TR: COB TRANSF EXT" },
    { "value": "TN", "label": "" },
    { "value": "U1", "label": "TR: TRANSF FONDOS" },
    { "value": "U2", "label": "TR: COMP/VTA M.E." },
    { "value": "U3", "label": "TR: CONC BANCARIA" },
    { "value": "U4", "label": "TR: GARANTIAS" },
    { "value": "U5", "label": "TR: OPERAC FINANC" },
    { "value": "U6", "label": "TR: DEP A PLAZOS" },
    { "value": "U7", "label": "TR: TARJ CREDITO" },
    { "value": "U8", "label": "TR: EMBARGO" },
    { "value": "U9", "label": "TR: EMBARGO" },
    { "value": "UA", "label": "TR: CCDTO SIMP EXT" },
    { "value": "UB", "label": "TR: CCDTO DOC EXT" },
    { "value": "UE", "label": "Tranferencia datos" },
    { "value": "WA", "label": "MM: SALIDA  MERC" },
    { "value": "WE", "label": "MM: ENTRADA MERC" },
    { "value": "WI", "label": "MM: INVENTARIO" },
    { "value": "WL", "label": "MM: SAL MERC C/ENT" },
    { "value": "WN", "label": "Entr.mercanc.neta" },
    { "value": "WP", "label": "Abono garantía" },
    { "value": "WR", "label": "Cargo garantía" },
    { "value": "WS", "label": "" },
    { "value": "X1", "label": "PM: ANULACION" },
    { "value": "X2", "label": "PP: ANULACION" },
    { "value": "X3", "label": "PS: ANULACION" },
    { "value": "X4", "label": "CS: ANULACION" },
    { "value": "XA", "label": "AA:  ANULACIÓN" },
    { "value": "XC", "label": "CI: ANULACION" },
    { "value": "XD", "label": "AR: ANULACION" },
    { "value": "XH", "label": "XH: ANULACION" },
    { "value": "XK", "label": "AP: ANULACION" },
    { "value": "XM", "label": "ML: ANULACION" },
    { "value": "XR", "label": "SD: ANULACION" },
    { "value": "XS", "label": "GL: ANULACION" },
    { "value": "XW", "label": "MM: ANULACION" },
    { "value": "XX", "label": "CO: ANULACION TASAS" },
    { "value": "XY", "label": "TR: ANULACION PAG" },
    { "value": "XZ", "label": "TR: ANULACION COB" },
    { "value": "Y1", "label": "TR: PAG TRANSF BANC" },
    { "value": "Y2", "label": "TR: PAG CH VOUCHER" },
    { "value": "Y3", "label": "TR: PAG CH VOUCHER" },
    { "value": "Y4", "label": "TR: PAG EFECTIVO" },
    { "value": "Y5", "label": "TR: PAG EXT" },
    { "value": "Y6", "label": "TR: PAG DIV" },
    { "value": "Z1", "label": "TR: COB EFCT CAJA" },
    { "value": "Z2", "label": "TR: COB CHEQ CAJA" },
    { "value": "Z3", "label": "TR: COB CHEQ EXTER" },
    { "value": "ZP", "label": "Contabilización pago" },
    { "value": "ZR", "label": "Reconciliac.bancaria" },
    { "value": "ZS", "label": "Pago por cheque" },
    { "value": "ZV", "label": "Compens.pag.anticip." },
    { "value": "ZZ", "label": "Transf.doc.facturac." }
  ];

  incme:any[]=[
    { "value": "&", "label": "ERC (P/ABONO EN CTA)" },
    { "value": "0", "label": "CTAS PAGAR NO EMITIDAS" },
    { "value": "1", "label": "CTA PAGAR RECLAMACIONES" },
    { "value": "2", "label": "ARRENDAM FINANCIERO + INTERES." },
    { "value": "A", "label": "ANTICIPOS POR PAGAR" },
    { "value": "B", "label": "Anticipo en activos fijos fin." },
    { "value": "C", "label": "GARANTIA POR ALQUILER" },
    { "value": "D", "label": "DIVIDENDOS" },
    { "value": "E", "label": "OTRAS CTAS DIVERSAS POR PAGAR" },
    { "value": "F", "label": "Solicitudes de anticipo" },
    { "value": "G", "label": "IGV DIFERIDO LEASING" },
    { "value": "H", "label": "Retención de garantía" },
    { "value": "I", "label": "Anticipo en AF inmaterial" },
    { "value": "J", "label": "IMPUESTOS ACREEDOR" },
    { "value": "K", "label": "OTRAS CUENTAS POR COBRAR" },
    { "value": "L", "label": "RENDICIONES" },
    { "value": "M", "label": "Anticipos, activos fij.mater." },
    { "value": "N", "label": "OBLIGACIONES FINANCIERAS" },
    { "value": "O", "label": "Anticipo en amortización" },
    { "value": "P", "label": "Solicitud de pago" },
    { "value": "S", "label": "Cheque-letra" },
    { "value": "T", "label": "DIETAS DE DIRECTORIO" },
    { "value": "V", "label": "Anticipo en existencias" },
    { "value": "W", "label": "Efecto descontable" },
    { "value": "Z", "label": "Leasing en curso" }
  ];

  bloqpago:any[]=[
    { "value": "",  "label": "Autorizado el pago" },
    { "value": "*", "label": "Omitir cuenta" },
    { "value": "A", "label": "Bloqueado el pago" },
    { "value": "B", "label": "BR: Pago bloqueado" },
    { "value": "I", "label": "CML: Contrato inv." },
    { "value": "N", "label": "Trat.post.entr.pagos" },
    { "value": "P", "label": "Orden de pago" },
    { "value": "R", "label": "Verif.facturas" },
    { "value": "V", "label": "Traslado de pagos" }
  ];

  viapago:any[]=[
    { "value": "B", "label": "Transferencia BCR" },
    { "value": "C", "label": "Cheque" },
    { "value": "D", "label": "Detracción SUNAT" },
    { "value": "E", "label": "Embargo SUNAT" },
    { "value": "G", "label": "Cheque Gerencia" },
    { "value": "L", "label": "Letra" },
    { "value": "R", "label": "Transferencia Bancaria - Cobro" },
    { "value": "T", "label": "Transferencia Bancaria" },
    { "value": "Z", "label": "Leasing en Curso" }
  ];

  listaRetenciones(value: string) {
    this.retencionesselected = this.retencioneslist.filter(a => a.indicador_tipo_retencion == value)
  }

  contabilizar() {




    this.data.cabecera.nro_documento=this.data.cabecera.nro_documento.padStart(10,"0");
    console.log(this.data)

    this.loadingService.show();
    this.service.contabilizarSolAnticipo(this.data).subscribe(value => {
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


  /*  let dataCabecera = this.data.detalleComprobante.map((value: DetalleComprobante,index:number) => {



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
    })*/

  }

  openModal(data:any[],item:any,field:string){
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
    }).onClose.subscribe((value:any[]) => {

      if(value.length>0){
        console.log(value[0].value)
        item[field]=value[0].value;

      }


    })
  }


}