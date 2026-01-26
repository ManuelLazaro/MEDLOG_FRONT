import {Component, EventEmitter, Input, Output, ViewChild} from '@angular/core';
import {Table, TableModule} from "primeng/table";
import {JsonPipe, NgClass, NgForOf, NgIf} from "@angular/common";
import {DynamicDialogConfig, DynamicDialogRef} from 'primeng/dynamicdialog';
import {FormsModule} from "@angular/forms";
import {InputTextModule} from "primeng/inputtext";


export interface ModalBusquedaData {
  label: string;
  value: any;
  selected:boolean;
}
export interface TableConfig{
  label:string,
  field:string
  selected:boolean;
}

@Component({
  selector: 'app-modal-busqueda',
  standalone: true,
  imports: [
    TableModule,
    NgForOf,
    NgIf,
    FormsModule,
    InputTextModule,
    JsonPipe,
    NgClass
  ],
  templateUrl: './modal-busqueda.component.html',
  styleUrl: './modal-busqueda.component.scss'
})
// @ts-ignore
export class ModalBusquedaComponent {
  rowSelected: any;

  @Input()
  data: any[]=[

  ];

  temp:any[]=[];


  tableConfig:TableConfig[]=[]


  @Input()
  titulo:string="";


  @Input()
  multiple:boolean=false;

  @ViewChild("dt") table!:Table;


  @Output() onPickRow = new EventEmitter<any>();


  constructor(   public ref: DynamicDialogRef,public configService: DynamicDialogConfig) {

    this.data=this.configService.data.data;
    this.temp=[...this.data]
    this.tableConfig= this.configService.data.table;

  }
  cerrar(){
    this.ref.close()
  }

  ngOnInit(): void {




  }


  aceptar(){

  this.ref.close(this.temp.filter(a=>a.selected))
  }

  cambio(row:ModalBusquedaData) {


    //solo permite seleccionar varios si es multiple

    if(!this.multiple) {
      this.temp.forEach(value => {
        value.selected = false;
      });
      row.selected = true;
    }

  }



  containsFunctionFor(filter:any){

    if(filter== '') this.temp=[...this.data];





    this.temp = this.data.filter(value => {
      let b = false;
      value.selected=false;
      this.tableConfig.forEach(col => {

        if(value[col.field]!=null && value[col.field]!=undefined && value[col.field].toString().toLowerCase().includes(filter.toLowerCase())){
          b = true;
        }



      });
      return b;
    });


  }

  cantidadSeleccionados():number {
    return this.temp.filter(value => value.selected).length;
  }


}
