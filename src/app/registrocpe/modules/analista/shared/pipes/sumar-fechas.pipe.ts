import { Pipe, PipeTransform } from '@angular/core';
import moment
  from "moment-timezone";

@Pipe({
  name: 'sumarFechas',
  standalone: true
})
export class SumarFechasPipe implements PipeTransform {

  transform(fecha: string, dias:any): any {

    const diasNumber = Number(dias);
    const fechaDate = new Date(fecha);
    let moment1 = moment(fechaDate).add(diasNumber, 'days');
    return moment1.format('DD/MM/YYYY');


  }

}
