import {AfterViewInit, Component, Input} from '@angular/core';
import { ContabilizarAntgastosService } from '../../service/contabilizar-antgastos.service';
import { ContabilizarAntgastosModel } from '../../models/contabilizar-antgastos.model';
import { DetalleSolAnticipoModel, PosicionSolAnticipoModel } from '@root/registrocpe/modules/contabilizar/models/DetalleComprobanteContaModel';
import { CommonModule } from '@angular/common';
import {FormsModule} from "@angular/forms";
import moment from 'moment';
import { ContabilizacionService } from '@root/registrocpe/modules/contabilizar/service/contabilizacion.service';
import {LoadingService} from "@root/main/shared/services/loading/loading.service";

@Component({
  selector: 'app-contabilizar-antgastos-detalle',
  standalone: true,
  imports: [CommonModule, FormsModule],
  providers: [ContabilizarAntgastosService, ContabilizacionService],
  templateUrl: './contabilizar-antgastos-detalle.component.html',
  styleUrls: ['./contabilizar-antgastos-detalle.component.scss']
})
export class ContabilizarAntgastosDetalleComponent implements AfterViewInit{

  @Input() item!: ContabilizarAntgastosModel ;

  @Input() clase_doc!: any[] ;
  @Input() bloq_pago!: any[] ;
  @Input() cme!: any[] ;
  @Input() via_pago!: any[] ;


  clase_doc_selected!: string;
  bloq_pago_selected!: string;
  cme_selected!: string;
  via_pago_selected!: string;

  disable:boolean=false;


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


  constructor(private conta:ContabilizarAntgastosService,private contabilizacionService:ContabilizacionService,
              private loadingService:LoadingService) { }

  contabilizarAnticipo(){

    try {
      //ARMAMOS el JSON PARA LA SOLICITUD DE ANTICIPO

      this.loadingService.show()

      let data:DetalleSolAnticipoModel={rfcParameters:{},
        cabecera:{
          fecha_documento:moment(new Date().toLocaleString("en-CA", {
            year: 'numeric', month: '2-digit', day: '2-digit', timeZone: "America/lima"
          })).format("YYYY-MM-DD"),
          clase_documento:this.clase_doc_selected,
          sociedad:this.item.sociedad,
          fecha_contabilizacion:this.datosUsuario.fechaContabilizacion,
          mes:moment(new Date().toLocaleString("en-CA", {
            year: 'numeric', month: '2-digit', day: '2-digit', timeZone: "America/lima"
          })).format("M"),
          moneda: this.item.moneda,
          tipo_cambio: null,
          texto_cabecera: this.item.motivo,
          nro_documento:this.item.beneficiario.padStart(10,"0"),
          indicador:this.cme_selected,
          numero_documento_ref:this.item.id
        },posiciones:[
          {
            importe: this.item.importe,
            fecha_base: moment(new Date().toLocaleString("en-CA", {
              year: 'numeric', month: '2-digit', day: '2-digit', timeZone: "America/lima"
            })).format("YYYY-MM-DD"),
            clave_bloqueo_pago: this.bloq_pago_selected,
            via_pago: this.via_pago_selected,
            numero_asignacion: null,
            texto_posicion: this.item.motivo
          }
        ]};
      console.log("VOY ENVIAR ESTO: ",data)



      this.contabilizacionService.contabilizarSolAnticipo(data).subscribe((res:any)=>{

        if(res.success){
          this.item.anticipo.nro_doc=res.data[0].ebelnr
          this.disable=true;
        }

        alert(res.message);
        this.loadingService.hide()
      })
    }catch (e){
      this.loadingService.hide()
      // @ts-ignore
      alert(e.toString())
    }
  }


  ngAfterViewInit(): void {
    this.clase_doc_selected = this.clase_doc.filter(a=>a.defecto=='X')[0]?.value
    this.bloq_pago_selected = this.bloq_pago.filter(a=>a.defecto=='X')[0]?.value
    this.cme_selected = this.cme.filter(a=>a.defecto=='X')[0]?.value
    this.via_pago_selected = this.via_pago.filter(a=>a.defecto=='X')[0]?.value
    console.log("ESTO ES ITem",this.item)
  }





}
