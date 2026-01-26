import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output
} from '@angular/core';
import {
  ValSap,
  Valsapcom
} from "@root/registrocpe/modules/analista/models/AnalistaModel";
import {
  DecimalPipe,
  JsonPipe,
  NgIf,
  NgStyle
} from "@angular/common";
import {
  BadgeComponent
} from "@root/registrocpe/shared/components/badge/badge.component";
import {
  sap_apto,
  SAP_BADGE,
  sap_contabilizado,
  sap_documentoContabilizado,
  sap_error,
  sap_pendiente
} from "@root/registrocpe/modules/analista/shared/constantes/sap-badge";
import {
  Config
} from "@root/config";

@Component({
  selector: 'app-detalle-sap-documentos',
  standalone: true,
  imports: [DecimalPipe, BadgeComponent, JsonPipe, NgIf, NgStyle],
  templateUrl: './detalle-sap-documentos.component.html',
  styleUrl: './detalle-sap-documentos.component.scss'
})
export class DetalleSapDocumentosComponent implements OnInit{
  ngOnInit(): void {

    const sap =this.datacom;

    for (let i = 0; i < sap.length; i++) {

      this.agregarImporte(sap[i]);

    }


    const hesmigo=this.data;
    for (let i = 0; i < hesmigo.length; i++) {

      this.suma_importe+=Number(hesmigo[i].neto);
    }

    this.importeFinal=this.validarImporte();
    this.importeChange.emit(this.importeFinal);

  }

  @Input() data: ValSap[] = []
  @Input() datacom: Valsapcom[]=[];
  mensajeFinal: any = {
    mensaje: "",
    color: "transparent",
    fontColor: "white",
    subtext: ""
  };
  fondoContabilizar=0;

  protected readonly SAP_BADGE = SAP_BADGE;
  protected readonly sap_documentoContabilizado = sap_documentoContabilizado;

  @Output() importeChange = new EventEmitter<string>();
  importeFinal: string="";
  importeFactura=0;
  importecn_nd=0;
  tipo_nota="";
  suma_importe=0;

  agregarImporte(sap:any){

    if(sap.name=="FACTURA" || sap.name =="RHE" ){
      this.importeFactura+=Number(sap.monto);
    }else{
      this.tipo_nota=sap.purcharseCode;
      this.importecn_nd+=Number(sap.monto);
    }

  }
  validarImporte(){





    if(this.tipo_nota=="07"){
      this.importeFactura=this.importeFactura-this.importecn_nd;
    }else
    if(this.tipo_nota=="08"){
      this.importeFactura=this.importeFactura+this.importecn_nd;
    }
    return ((this.importeFactura.toFixed(2) as any) -(this.suma_importe.toFixed(2) as any)).toFixed(2).toString().replace(/(\.\d+)|\B(?=(\d{3})+(?!\d))/g, function(m,g1){
      return g1 || ","
    });

  }

  validacionFacturaSap(sap: any){


    if(sap.contabilizado_sap ==0 || sap.contabilizado_sap ==null){

      if(sap.mensaje!=null && sap.mensaje!=''){

        let mensaje = sap.mensaje.toString().split("-")[0];

        if(mensaje=="009"){
          this.fondoContabilizar=1;
          return sap_apto;

        }else if(mensaje=="008"){
          return  sap_contabilizado;
        }else{
          return sap_error;
        }



      }else{
        return sap_pendiente;
      }


    }else{
      return sap_contabilizado;
    }




  }


  protected readonly Number = Number;
  protected readonly Config = Config;

  openFile(idFile: number | undefined) {
    let url=this.Config.API_URL
    if(idFile!=0 && idFile!=null && idFile!=undefined){
      window.open(`${url}/api/file/${idFile}`, '_blank');
    }

  }
}
