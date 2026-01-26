import { Component, Input } from '@angular/core';
import { MonitorViajesModel } from '../../models/MonitorViajesModel';
import { MonitorViajesService } from '../../service/monitor-viajes.service';
import { MonitorViajeDetalleModel } from '../../models/monitor-viajes-detalle.model';
import { NgxPaginationModule } from 'ngx-pagination';
import { DecimalPipe,DatePipe } from '@angular/common';
import { LoadingService } from '@root/main/shared/services/loading/loading.service';

@Component({
  selector: 'app-monitor-viajes-detalle',
  standalone: true,
  imports: [NgxPaginationModule, DecimalPipe,DatePipe],
  templateUrl: './monitor-viajes-detalle.component.html',
  styleUrls: ['./monitor-viajes-detalle.component.scss']
})
export class MonitorViajesDetalleComponent {
  @Input() item!: MonitorViajesModel ;
  data:MonitorViajeDetalleModel[] = [];
  tempData:MonitorViajeDetalleModel[] = [];
  currentPage: number = 1;
  sizeLimit:number = 3;

  constructor(private service: MonitorViajesService,private loadingService: LoadingService){}

  ngOnInit(){
    console.log("ESTE ES ITEM que abro",this.item);
    this.loadingService.show();
    this.service.getMonitorViajeDetalle(this.item.id).subscribe({
      next: (value) => {
        console.log("ESTO TRAE MONITOR VIAJES SERVICe");
        console.log(value);
        this.data = value.data;
        this.tempData = value.data;
        
        // Log the SUNAT validation values for each item
        this.data.forEach((item, index) => {
          console.log(`Item ${index + 1} - Validación SUNAT:`, item.validacion_sunat);
        });
      },
      error: () => {
        console.log("ERROR MONITOR VIAJES SERVICe");
        this.loadingService.hide();
      },
      complete: () => {
        this.loadingService.hide();
      }
    })
  }

  descargarPDFComprobante(item: MonitorViajeDetalleModel) {
    if (item.comprobante && item.comprobante.id_pdf) {
      try {
        const link = document.createElement('a');
        link.href = `data:application/pdf;base64,${item.comprobante.id_pdf}`;
        link.download = `${item.comprobante.nombre}.pdf`;
        link.style.display = 'none';

        document.body.appendChild(link);
        link.click();

        document.body.removeChild(link);
      } catch (error) {
        console.error('Error al descargar el PDF del comprobante:', error);
        alert('Error al descargar el archivo PDF del comprobante');
      }
    } else {
      alert('No hay archivo PDF disponible para este comprobante');
    }
  }

  protected calculateImporteTotal(importe: any, impto: any) {
    try {
      return (Number(importe) + Number(impto)).toFixed(2);
    }catch (error) {
      return ""
    }
  }
}