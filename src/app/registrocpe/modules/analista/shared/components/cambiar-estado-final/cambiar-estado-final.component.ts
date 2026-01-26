import { Component } from '@angular/core';
import {
  DynamicDialogConfig,
  DynamicDialogRef
} from "primeng/dynamicdialog";
import {
  OnEventArgs
} from "angular-slickgrid";
import {
  AnalistaCommandService
} from "@root/registrocpe/modules/analista/service/analista-command.service";


@Component({
  selector: 'app-cambiar-estado-final',
  standalone: true,
  imports: [],
  providers:[AnalistaCommandService],
  templateUrl: './cambiar-estado-final.component.html',
  styleUrl: './cambiar-estado-final.component.scss'
})
export class CambiarEstadoFinalComponent {
  data: OnEventArgs;

  constructor(public config: DynamicDialogConfig,    public ref: DynamicDialogRef,private service:AnalistaCommandService) {
    this.data = this.config.data;

    console.log(this.data)
  }
  guardar(estado:string){


    let datos = this.data.dataView.getItems();
    let ruc=this.data.dataContext.ruc;
    let comprobante=this.data.dataContext.comprobante;
    let referencia=this.data.dataContext.referencia;
    let codComprobante=this.data.dataContext.codComprobante;
    let referenciadata=datos.filter((item) => item.ruc == ruc && item.comprobante == referencia);
    if(referenciadata.length>0){
      let payload={
        comprobante:comprobante,
        ruc:ruc,
        tipo:codComprobante,
        referencia:referencia,
        estadofinal:estado,
        oldestado:this.data.dataContext.statusFinal,
        solo:false
      }
      this.service.updateEstado(payload).subscribe(value => {
        if(value.success){
          this.data.dataContext.statusFinal=estado;
          let itemdata=referenciadata[0];
          itemdata.statusFinal=estado;
          this.data.dataView.updateItem(itemdata.id, itemdata);
          this.data.dataView.updateItem(this.data.dataContext.id, this.data.dataContext);
          alert(value.message)
          this.close()
        }else{
          alert(value.message)
        }
      })

    }else{
      let payload={
        comprobante:comprobante,
        ruc:ruc,
        tipo:codComprobante,
        referencia:referencia,
        estadofinal:estado,
        oldestado:this.data.dataContext.statusFinal,
        solo:true
      }
      this.service.updateEstado(payload).subscribe(value => {
        if(value.success){
          this.data.dataContext.statusFinal=estado;
          this.data.dataView.updateItem(this.data.dataContext.id, this.data.dataContext);
          alert(value.message)
          this.close()
        }else{
          alert(value.message)
        }
      })
    }



  }
  close(){
  this.ref.close();
  }
}
