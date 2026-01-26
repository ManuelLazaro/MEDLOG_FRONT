import { Pipe, PipeTransform } from '@angular/core';
import moment from "moment-timezone";
@Pipe({
  name: 'fechaHoraFormat',
  standalone: true
})
export class FechaHoraFormatPipe implements PipeTransform {

  transform(value: any,iniformat:string,finformat:string): string {

    if(value==undefined){
      return value;
    }

    moment.tz.setDefault('America/Lima');
    return moment(value,iniformat).format(finformat);


  }

}
