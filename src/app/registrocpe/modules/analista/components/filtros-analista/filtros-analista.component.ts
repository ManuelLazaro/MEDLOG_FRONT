import {
  Component,
  Input,
  signal,
  WritableSignal
} from '@angular/core';
import {
  JsonPipe,
  NgClass,
  NgIf
} from "@angular/common";
import {
  FormsModule
} from "@angular/forms";
import moment
  from "moment-timezone";
import {
  AnalistaModel,
  EmpresasAnalistaModel
} from "@root/registrocpe/modules/analista/models/AnalistaModel";


export interface FilterModel {

  value: any;
  field: string;

}


@Component({
  selector: 'app-filtros-analista',
  standalone: true,
  imports: [NgClass, FormsModule, JsonPipe, NgIf],
  templateUrl: './filtros-analista.component.html',
  styleUrl: './filtros-analista.component.scss'
})
export class FiltrosAnalistaComponent {
  rucActive: boolean = false;
  ini: any = '';
  today: any = '';
  ssc: string = "";

  @Input() sociedades: any[] = [];
  @Input() empresas: EmpresasAnalistaModel[] = [];
  @Input() escenarios: any[] = [];
  @Input() formas_pago: any[] = [];
  @Input() mensajes: any[] = [];
  @Input() dataSignal: WritableSignal<AnalistaModel[]> = signal([]);
  @Input() filterListSignal: WritableSignal<FilterModel[]> = signal([]);
  @Input() notas: any[] = [];
  @Input() notasncnd: any[] = [];
  @Input() tempSignal: WritableSignal<AnalistaModel[]> = signal([]);




  @Input() filterSignal: WritableSignal<boolean> = signal(true);

  @Input() fecha: WritableSignal<{
    desde: string;
    hasta: string;
    ruc: string[]

  }> = signal({
    desde: '',
    hasta: '',
    ruc: []
  })
  @Input() mensajetable: string = "Mostrando registros del 0 al 0 de un total de  0 Registros";

  constructor() {
    let date = new Date();
    //date.setFullYear(date.getFullYear() - 1);
    date.setMonth(date.getMonth() - 3);
    this.today = new Date().toISOString().split('T')[0];
    this.ini = date.toISOString().split('T')[0]

  }

  load(a: string, s: string, b: string, c: string) {
    this.fecha.set({
      desde: moment(b, 'YYYY-MM-DD').format('DD/MM/YYYY'),
      hasta: moment(c, 'YYYY-MM-DD').format('DD/MM/YYYY'),
      ruc: s.trim().length == 0 ? [] : s.split(',')
    })
    this.filterSignal.set(false);
    this.filterListSignal.set([]);

  }
  filtrarNC($event: any, contains: string, typedata: string, field: string) {
    this.filterGlobal({
      target: {
        value: "L13"
      }
    }, 'contains', 'none', 'prefix')
    this.filterGlobal($event, 'equals', 'none', 'codigoNota')
  }
  filtrarND($event: any, contains: string, typedata: string, field: string) {
    this.filterGlobal({
      target: {
        value: "L14"
      }
    }, 'contains', 'none', 'prefix')
    this.filterGlobal($event, 'equals', 'none', 'codigoNota')
  }

  filterGlobal($event: any, contains: string, typedata: string, field: string) {

    console.log($event)
    // @ts-ignore
    let data;
    try {
      data = ($event.target as HTMLInputElement).value;
    } catch (e) {
      data = $event.value;
    }
    if (typedata == "date") {
      if (data != "") {
        data = this.convertDate(data);
      }
      if (data.length == 0) {
        this.filterListSignal.update(value => {
          return value.filter(value => {
            return value.field != field;
          })
        })
        const llrepeat = this.filterListSignal().filter(value => {

          return value.field == field
        })

        if (llrepeat.length > 0) {
          this.filterListSignal.update(value => {
            return value.filter(value => {
              return value.field != field
            });
          })
        }
        this.filterListSignal().forEach((valued, index) => {
          if (index == 0) {

            this.dataSignal.set(this.tempSignal());

            /*this.data = this.temp;*/
          }
          const temp = this.dataSignal().filter((value: any) => {
            const valToCompare = (valued.field === 'prefix' && !value[valued.field]) ? 'INC' : value[valued.field];
            if (valToCompare != null) {
              return String(valToCompare).toLowerCase().includes(String(valued.value).toLowerCase());
            }
            return false;
          })
          /*this.data = temp;*/
          this.dataSignal.set(temp);
        })
      } else {
        const llrepeat = this.filterListSignal().filter(value => {
          return value.field == field
        })
        if (llrepeat.length > 0) {
          this.filterListSignal.update(value => {
            return value.filter(value => {
              return value.field != field
            });
          })
        }
        const filterNew: FilterModel = {
          value: data,
          field: field
        };

        this.filterListSignal().push(filterNew);
        this.filterListSignal().forEach((valued, index) => {
          if (index == 0) {
            /*this.data = this.temp;*/
            this.dataSignal.set(this.tempSignal());
          }
          const temp = this.dataSignal().filter((value: any) => {
            const valToCompare = (valued.field === 'prefix' && !value[valued.field]) ? 'INC' : value[valued.field];
            if (valToCompare != null) {
              return String(valToCompare).toLowerCase().includes(String(valued.value).toLowerCase());
            }
            return false;
          })
          /*this.data = temp;*/
          this.dataSignal.set(temp);
        })
      }
    } else {
      if (data.trim().length == 0) {
        this.filterListSignal.update(value => {
          return value.filter(value => {
            return value.field != field;
          })
        })
        const llrepeat = this.filterListSignal().filter(value => {
          return value.field == field
        })
        if (llrepeat.length > 0) {
          this.filterListSignal.update(value => {
            return value.filter(value => {
              return value.field != field
            });
          })
        }
        const filterNew: FilterModel = {
          value: data,
          field: field
        };
        if (this.filterListSignal().length == 0) {
          /*this.data = this.temp;*/
          this.dataSignal.set(this.tempSignal());

        }

        this.filterListSignal().forEach((valued, index) => {

          if (index == 0) {
            /*this.data = this.temp;*/
            this.dataSignal.set(this.tempSignal());
          }

          const temp = this.dataSignal().filter((value: any) => {
            const valToCompare = (valued.field === 'prefix' && !value[valued.field]) ? 'INC' : value[valued.field];
            if (valToCompare != null) {
              return String(valToCompare).toLowerCase().includes(String(valued.value).toLowerCase());
            }
            return false;
          })
          /*this.data = temp;*/
          this.dataSignal.set(temp);
        })
      } else {
        const llrepeat = this.filterListSignal().filter(value => {
          return value.field == field
        })
        if (llrepeat.length > 0) {
          this.filterListSignal.update(value => {
            return value.filter(value => {
              return value.field != field
            });
          })
        }
        const filterNew: FilterModel = {
          value: data,
          field: field
        };
        this.filterListSignal().push(filterNew);
        this.filterListSignal().forEach((valued, index) => {
          if (index == 0) {
            /*this.data = this.temp;*/
            this.dataSignal.set(this.tempSignal());
          }
          const temp = this.dataSignal().filter((value: any) => {
            const valToCompare = (valued.field === 'prefix' && !value[valued.field]) ? 'INC' : value[valued.field];
            if (valToCompare != null) {
              return String(valToCompare).toLowerCase().includes(String(valued.value).toLowerCase());
            }
            return false;
          })
          /*this.data = temp;*/
          this.dataSignal.set(temp);

        })
      }
    }


    if (this.filterListSignal().length == 0) {
      this.mensajetable = `Mostrando registros del 1 al ${this.dataSignal().length} de un total de  ${this.dataSignal().length} Registros`
    } else {
      this.mensajetable = `Mostrando registros del 1 al ${this.dataSignal().length} de un total de  ${this.dataSignal().length} registros (filtrado de un total de ${this.tempSignal().length})`
    }
    /*$event.value = ''*/
  }
  totalRows = 0;
  convertDate(date: any) {
    var datePart = date.match(/\d+/g),
      year = datePart[0],
      month = datePart[1],
      day = datePart[2];

    return day + '/' + month + '/' + year;
  }


}
