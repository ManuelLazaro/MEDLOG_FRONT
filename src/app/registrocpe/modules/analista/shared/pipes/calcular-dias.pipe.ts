import { Pipe, PipeTransform } from '@angular/core';
import moment
  from "moment-timezone";

@Pipe({
  name: 'calcularDias',
  standalone: true
})
export class CalcularDiasPipe implements PipeTransform {

  transform(fechavec: any, fechacuota: any): any {
    if (fechacuota.length > 0) {
      try {

        let fechadias = moment(fechavec, 'DD/MM/YYYY');
        let fechacuotas = moment(fechacuota, 'YYYY-MM-DD');
        let diffDays = fechadias.diff(fechacuotas, 'days');
        let texto=String(diffDays) == '0' ? "0 Dias" : String(Math.abs(Number(String(diffDays)))) + ' Dias';

        if(isNaN(diffDays)){
            return "0 Dias";
        }

        return String(diffDays) == '0' ? "0 Dias" : String(Math.abs(Number(String(diffDays)))) + ' Dias';
      } catch (e) {

        return "0 Dias";
      }
    } else {
      return "0 Dias";
    }
  }

}
