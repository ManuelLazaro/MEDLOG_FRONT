import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  Renderer2,
  ViewChild
} from '@angular/core';
import {
  CdkFixedSizeVirtualScroll,
  CdkVirtualScrollViewport
} from "@angular/cdk/scrolling";
import {
  DecimalPipe,
  NgForOf,
  NgIf,
  NgStyle
} from "@angular/common";
import {
  DetalleAnalistaFactoringModel
} from "@root/registrocpe/modules/analista-factoring/models/DetalleAnalistaFactoringModel";

@Component({
  selector: 'app-detalle-sap-documentos-sunat',
  templateUrl: './detalle-sap-documentos-sunat.component.html',
  standalone: true,
  imports: [
    CdkVirtualScrollViewport,
    CdkFixedSizeVirtualScroll,
    NgIf,
    NgForOf,
    NgStyle,
    DecimalPipe
  ],
  styleUrls: ['./detalle-sap-documentos-sunat.component.scss']
})
export class DetalleSapDocumentosSunatComponent implements OnInit {

  @ViewChild(CdkVirtualScrollViewport) viewport!: CdkVirtualScrollViewport;

  @Input()
  data: DetalleAnalistaFactoringModel[]=[];

  datamodificada:any[]=[];

  calculateDistinctData() {
    const map = new Map<string, any>();

    this.data.forEach(value => {
      const key = `${value.pedido}-${value.moneda}-${value.importe_orden_facturado}-${value.importe_orden_pendiente}-${value.importe_orden}`;

      if (!map.has(key)) {
        map.set(key, {
          pedido: value.pedido,
          moneda: value.moneda,
          importe_orden_facturado: value.importe_orden_facturado,
          importe_orden_pendiente: value.importe_orden_pendiente,
          importe_orden: value.importe_orden
        });
      }
    });

    return Array.from(map.values());
  }




   public inverseOfTranslation(): string {
    if (!this.viewport) {
      return '-8px';
    }
    let offset = this.viewport.getOffsetToRenderedContentStart();


     if(offset==0){
       offset=1;
     }

    return `-${offset}px`;
  }


  @Input()
  index: number = 0;


  constructor(private render:Renderer2) { }


  newdata:any[]=[];
  newdata2:any[]=[];



  dataformateadaOrdenes(){
    return this.data.filter(b=>b.tipo_validacion=='ST06').filter(b=>b.tipo_estado=="ERROR").length>0;
  }
  dataformateadaImporte(){
    return this.data.filter(b=>b.tipo_validacion=='ST07').filter(b=>b.tipo_estado=="ERROR").length>0;
  }

  dataformateadaMoneda(){
    return this.data.filter(b=>b.tipo_validacion=='ST08').filter(b=>b.tipo_estado=="ERROR").length>0;
  }

  mensajeOrdenes(){
    try {
      let mensaje = this.data.filter(b=>b.tipo_validacion=='ST06');
      return mensaje.filter(b=>b.tipo_estado=="OK").length==0 ? mensaje[0].message : "" ;
    }catch (e){
      return "";
    }
  }

  mensajeImporte(){

    try {
      let mensaje = this.data.filter(b=>b.tipo_validacion=='ST07');
      return mensaje.filter(b=>b.tipo_estado=="OK").length==0 ? mensaje[0].message : "" ;
    }catch (e){
      return "";
    }

  }

  mensajeOrdenesMoneda(){
    try {
      let mensaje = this.data.filter(b=>b.tipo_validacion=='ST08');
      return mensaje.filter(b=>b.tipo_estado=="OK").length==0 ? mensaje[0].message : "" ;
    }catch (e){
      return "";
    }
  }

  ngOnInit(): void {


    this.datamodificada=this.calculateDistinctData();



  }



  importeFinal:any;

  mensajeFinal:any={
    mensaje: "",
    color: "transparent",
    fontColor: "white",subtext:""};


  validarImporte(){



  }


  convertirNumero(monto_sin_igv: any) {

    try {
      return Number(monto_sin_igv);
    }catch (e){
      return 0;
    }
  }

  openDetailMigoHes(hesmigo: any) {
    hesmigo.open=!hesmigo.open;
    this.newdata.forEach((item1: any) => {

      item1.forEach((item: any) => {

        if(item.hidenPedido==hesmigo.pedido){
          item.open=hesmigo.open;
        }
      })


    })

  }
}
