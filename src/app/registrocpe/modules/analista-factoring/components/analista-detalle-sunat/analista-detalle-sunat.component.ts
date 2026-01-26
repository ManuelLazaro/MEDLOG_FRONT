import { Component } from '@angular/core';
import {
  SlickDataView,
  SlickGrid,
  SlickRowDetailView
} from "angular-slickgrid";

@Component({
  selector: 'app-analista-detalle-sunat',
  templateUrl: './analista-detalle-sunat.component.html',
  styleUrl: './analista-detalle-sunat.component.scss'
})
export class AnalistaDetalleSunatComponent {

  model: any;
  addon!: SlickRowDetailView;
  grid!: SlickGrid;
  dataView!: SlickDataView;
  id: any;
  activeindex: any[] = [];

  constructor() {
  }

  ngOnInit(): void {

    this.getIndex();
  }

  onTabClose(event: any) {
    this.activeindex = this.activeindex.filter(a => a != event.index);
  }

  onTabOpen(event: any) {

    this.activeindex.push(event.index);
  }

  getIndex() {

    this.activeindex = [1]
  }


  disableScroll() {


  }

  toggleItem(item: any) {
    item.active = !item.active;
  }
}
