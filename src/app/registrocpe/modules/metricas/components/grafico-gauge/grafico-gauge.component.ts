import {
  AfterViewInit,
  Component,
  EventEmitter,
  Input,
  Output
} from '@angular/core';
import {
  MetricaUsuarioContabilizacionesModel
} from "@root/registrocpe/modules/metricas/models/metricasModel";
import {
  MetricasService
} from "@root/registrocpe/modules/metricas/service/metricas.service";
import {
  LoadingService
} from "@root/main/shared/services/loading/loading.service";

@Component({
  selector: 'app-grafico-gauge',
  templateUrl: './grafico-gauge.component.html',
  styleUrl: './grafico-gauge.component.scss'
})
export class GraficoGaugeComponent  implements AfterViewInit{

  single:any[]=[];
  view: any = [250, 250];
  legend: boolean = true;
  legendPosition: any = 'below';

  colorScheme:any = {
    domain: ['#5AA454', '#E44D25', '#CFC0BB', '#7aa3e5', '#a8385d', '#aae3f5']
  };



  data:MetricaUsuarioContabilizacionesModel[]=[];



  @Input() filter!: string;
  @Output() filterChange = new EventEmitter<string>();

  constructor(private metricasService: MetricasService, private loadingService: LoadingService) {

    this.filterChange.subscribe(value=>{
        this.metricasService.cargarMetricasUsuarioContabilizaciones(value).subscribe(value => {
            this.data = value.data;
            alert("me cambian")
            this.single = [...new Set(this.data.map((item)=>item.usuario))].map((usuario)=>{
            return {
                name:usuario,
                value:this.data.filter((item)=>item.usuario===usuario).length
            }
            })

        })
    })

  }

  ngAfterViewInit() {

    this.metricasService.cargarMetricasUsuarioContabilizaciones(this.filter).subscribe(value => {

      this.data = value.data;

      this.single = [...new Set(this.data.map((item)=>item.usuario))].map((usuario)=>{
        return {
          name:usuario,
          value:this.data.filter((item)=>item.usuario===usuario).length
        }
      })

    })


  }

}
