
import { DatePipe } from '@angular/common';
import { ContabilizarAntgastosRESTModel } from '../models/contabilizar-antgastos.model';
import { ContabilizarAntgastosModel } from '../models/contabilizar-antgastos.model';
export class AntGastosMapper {
    static toAntGastos(data:ContabilizarAntgastosRESTModel):ContabilizarAntgastosModel{
        return {
            sociedad: data.sociedad,
            descripcion: data.descripcion,
            beneficiario: data.beneficiario,
            nombre: data.nombre,
            id: data.id,
            fecha_solicitud: new DatePipe('en-US').transform(data.fecha_solicitud, 'dd/MM/yyyy')??"",
            fecha_aprobacion: new DatePipe('en-US').transform(data.fecha_aprobacion, 'dd/MM/yyyy')??"",
            tipo: data.tipo,
            referencia: data.referencia,
            motivo: data.motivo,
            moneda: data.moneda,
            importe: data.importe,
            area: data.area,
            autorizacion: data.autorizacion,
            anticipo: data.anticipo,
            open: false,
            tipo_anticipo:data.tipo_anticipo,
            solicitante:data.solicitante
        }
    }

    static  toArrayAntGastosModel(data:ContabilizarAntgastosRESTModel[]):ContabilizarAntgastosModel[]{
        return data.map(item=>this.toAntGastos(item))
    }
}
