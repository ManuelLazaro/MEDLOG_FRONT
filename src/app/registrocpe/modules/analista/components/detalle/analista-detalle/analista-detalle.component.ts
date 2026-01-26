import {
  Component,
  OnInit
} from '@angular/core';
import {
  JsonPipe,
  NgClass
} from "@angular/common";
import {
  SlickDataView,
  SlickGrid,
  SlickRowDetailView
} from "angular-slickgrid";
import {
  FechaHoraFormatPipe
} from "@root/registrocpe/shared/pipes/fecha-hora-format.pipe";
import {
  ContenidoDetalleAnalistaComponent
} from "@root/registrocpe/modules/analista/components/detalle/contenido-detalle-analista/contenido-detalle-analista.component";
import {
  StateAnalistaService
} from "@root/registrocpe/modules/analista/service/state-analista.service";

@Component({
  selector: 'app-analista-detalle',
  standalone: true,
  imports: [
    NgClass,
    JsonPipe,
    FechaHoraFormatPipe,
    ContenidoDetalleAnalistaComponent
  ],
  providers:[],
  templateUrl: './analista-detalle.component.html',
  styleUrl: './analista-detalle.component.scss'
})
export class AnalistaDetalleComponent implements  OnInit{
  ngOnInit(): void {



  }

  model: any;
  addon!: SlickRowDetailView;
  grid!: SlickGrid;
  dataView!: SlickDataView;
  id: any;

  toggleItem(item: any) {
    item.active = !item.active;
  }
}
