import {Component, OnInit, ViewEncapsulation} from '@angular/core';

import {ConfirmationService} from "primeng/api";
import {
  PropertiesTituloPagina
} from "@root/registrocpe/shared/components/titulo-pagina/titulo-pagina.component";
import {
  LoadingService
} from "@root/main/shared/services/loading/loading.service";
import {
  EntrenamientoService
} from "@root/configuracion/modules/entrenamiento/service/entrenamiento.service";
import {
  ContenidoEntrenamientoResponse
} from "@root/configuracion/modules/entrenamiento/models/etiquetasEntrenamientoModel";

@Component({
  selector: 'app-entrenar',
  templateUrl: './entrenar.component.html',
  styleUrls: ['./entrenar.component.scss'],

})
export class EntrenarComponent implements OnInit {
  props: PropertiesTituloPagina={
    titulo:"Carga de documentos",
    e:""
  };
  visibleModal:boolean=false;
  data!:ContenidoEntrenamientoResponse;


  constructor(private service:EntrenamientoService,private loading:LoadingService,private confirm:ConfirmationService) { }

  ngOnInit(): void {
    this.loading.show();
    try {
      this.service.cargarContenido().subscribe(value => {
        if(value.success){
          this.data=value.data;
        }else{
          alert(value.message)
        }

        this.loading.hide()
      },error => {
        this.loading.hide();
      })
    }catch (e){
      this.loading.hide();
    }
  }


  entrenar() {
      this.loading.show();
      this.service.entrenarTodo().subscribe(value => {
        if(value.success){
         alert(value.message)
        }else{
          alert(value.message)
        }
      },error => {
        this.loading.hide();
      },() => {
        this.loading.hide();
      })
  }
}
