import {
  Component,
  Input
} from '@angular/core';
import {
  JsonPipe
} from "@angular/common";

export interface PropertiesTituloPagina{

  titulo:string;
  e:string;
  eactive?:boolean
  icono?:string;

}


@Component({
  selector: 'app-titulo-pagina',
  standalone: true,
  imports: [
    JsonPipe
  ],
  templateUrl: './titulo-pagina.component.html',
  styleUrl: './titulo-pagina.component.scss'
})
export class TituloPaginaComponent {

  @Input()
  factoring:boolean=false;

  @Input()
  properties:PropertiesTituloPagina;
  displayBasic2: boolean=false;

  constructor() {

    this.properties={
      titulo:"NOT FOUND",
      e:"e",
      eactive:false,
      icono:"fa-cogs"
    }

  }

  ngOnInit(): void {
  }

}
