import { MonitorViajesModel, MonitorViajesRESTModel } from "../models/MonitorViajesModel";
import { DatePipe } from '@angular/common';
export class MonitorViajesMapper {
    static toMonitorViajes(data:MonitorViajesRESTModel):MonitorViajesModel{
        return {
            sociedad: data.sociedad,
            solicitante: data.solicitante,
          solicitante_id: data.solicitante_id,
            id: data.id,
            fecha_solicitud: new DatePipe('en-US').transform(data.fecha_solicitud, 'dd/MM/yyyy')??"",
            motivo: data.motivo,
            moneda: data.moneda,
            importe: data.importe,
            area: data.area,
            autorizacion: data.autorizacion,
            anticipo: data.anticipo,
            nro_doc_anticipo: data.nro_doc_anticipo,
            rendicion: data.rendicion,
            aprobacion_gastos: data.aprobacion_gastos,
            liquidacion: data.liquidacion,
            open: false,
            id_archivo: data.id_archivo,
          contabilizado:data.contabilizado,
          tipo:data.tipo
        }
    }

    static toArrayMonitorViajesModel(data:MonitorViajesRESTModel[]):MonitorViajesModel[]{
        return data.map(item=>this.toMonitorViajes(item))
    }
}
