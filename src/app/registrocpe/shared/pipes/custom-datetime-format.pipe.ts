import {Pipe, PipeTransform} from '@angular/core';
import moment from "moment-timezone";

@Pipe({
  name: 'customDatetimeFormat', standalone: true
})
export class CustomDatetimeFormatPipe implements PipeTransform {

  transform(value: string): string {


    moment.tz.setDefault('America/Lima');
    return moment(value).format('YYYY-MM-DDTHH:mm');


  }

}
