import { Component } from '@angular/core';
import {
  ChartConfiguration
} from "chart.js";
import {
  MetricasService
} from "@root/registrocpe/modules/metricas/service/metricas.service";
import {
  LoadingService
} from "@root/main/shared/services/loading/loading.service";
import {
  filtros
} from "@root/registrocpe/modules/metricas/shared/const/filtros";
import {
  calcularPorcentajeFn,
  calculateDateRangeFn
} from "@root/registrocpe/modules/metricas/service/calculateDateRangeFn";

@Component({
  selector: 'app-facturas-contabilizaciones',
  templateUrl: './facturas-contabilizaciones.component.html',
  styleUrl: './facturas-contabilizaciones.component.scss'
})
export class FacturasContabilizacionesComponent {
  data: any[] = [];



  dateRange = filtros;
  public doughnutChartLabels: string[] = ['Dazzle', 'NO Dazzle'];
  public doughnutChartDatasets: ChartConfiguration<'doughnut'>['data']['datasets'] = [{
    data: [350, 450],
    label: 'Contabilizaciones',
    backgroundColor:(ctx, options) => {
      let index = ctx.dataIndex;
      let value = ctx.dataset.data[index];
      let colors = ['#5906d5', '#db05bd'];
      return value > 0 ? colors[index] : 'rgba(0, 0, 0, 0)';
    },
  },
  ];
  public doughnutChartOptions: ChartConfiguration<'doughnut'>['options'] = {
    responsive: false,
    plugins: {
      legend: {
        position: 'left'
      },
    }
  };




  loading: boolean = true;
  view: any = [500, 80];

  // options
  showXAxis: boolean = true;
  showYAxis: boolean = true;
  gradient: boolean = false;
  showLegend: boolean = true;
  showXAxisLabel: boolean = true;
  yAxisLabel: string = '';
  showYAxisLabel: boolean = true;
  xAxisLabel: string = 'Contabilizaciones';

  colorScheme:any = {
    domain: ['#5AA454', '#A10A28', '#C7B42C', '#AAAAAA']
  };




  cantidadDazzle = 0;
  cantidadNoDazzle = 0;

  constructor(private metricasService: MetricasService, private loadingService: LoadingService) {

  }

  ngAfterViewInit() {
    this.loadingService.show()
    this.metricasService.cargarMetricasContabilizaciones('LAST_7_DAYS').subscribe((response) => {
      this.data = response.data;
      this.cantidadDazzle = response.data.filter(bb => bb.contabilizado_dazzle == 'X').length;
      this.cantidadNoDazzle = response.data.filter(bb => bb.contabilizado_dazzle != 'X').length;

      this.escenarios=[...new Set(response.data.map(bb=>bb.prefijo))].sort();

      let escenarios_datos=this.escenarios.map(value => {
        let datos_by_prefijo=this.data.filter((dato:any)=>dato.prefijo==value)
        return {
          value:datos_by_prefijo.length,
          valuenodazzle:datos_by_prefijo.filter(bb=>bb.contabilizado_dazzle != 'X').length,
          valuedazzle:datos_by_prefijo.filter(bb=>bb.contabilizado_dazzle == 'X').length,
          name:value + " - " + (this.data.filter(bb=>bb.prefijo==value).length>0 ? this.data.filter(bb=>bb.prefijo==value)[0].nombre : ""),
        };
      })
      escenarios_datos.sort((a, b) => {
        return b.value - a.value;
      })
      this.contabilizados_escenarios=[...escenarios_datos];
      this.loading=false;

      this.doughnutChartDatasets = [{
        data: [this.cantidadDazzle, this.cantidadNoDazzle],
        label: 'Contabilizaciones',
        backgroundColor:(ctx, options) => {
          let index = ctx.dataIndex;
          let value = ctx.dataset.data[index];
          let colors = ['#5906d5', '#db05bd'];
          return value > 0 ? colors[index] : 'rgba(0, 0, 0, 0)';
        },
      }]
      this.loadingService.hide()
    }, error => {
      this.loadingService.hide()
    }, () => {
      this.loadingService.hide()
    });



  }

  cambiarRango(dato: any) {

    this.loadingService.show()
    this.metricasService.cargarMetricasContabilizaciones(dato).subscribe((response) => {
      this.data = response.data;

      this.cantidadDazzle = response.data.filter(bb => bb.contabilizado_dazzle == 'X').length;
      this.cantidadNoDazzle = response.data.filter(bb => bb.contabilizado_dazzle != 'X').length;

      this.escenarios=[...new Set(response.data.map(bb=>bb.prefijo))].sort();

      let escenarios_datos=this.escenarios.map(value => {
        let datos_by_prefijo=this.data.filter((dato:any)=>dato.prefijo==value)
        return {
          value:datos_by_prefijo.length,
          valuenodazzle:datos_by_prefijo.filter(bb=>bb.contabilizado_dazzle != 'X').length,
          valuedazzle:datos_by_prefijo.filter(bb=>bb.contabilizado_dazzle == 'X').length,
          name:value + " - " + (this.data.filter(bb=>bb.prefijo==value).length>0 ? this.data.filter(bb=>bb.prefijo==value)[0].nombre : ""),

        };
      })
      escenarios_datos.sort((a, b) => {
        return b.value - a.value;
      })
      this.contabilizados_escenarios=[...escenarios_datos];

      this.doughnutChartDatasets = [{
        data: [this.cantidadDazzle, this.cantidadNoDazzle],
        label: 'Contabilizaciones',
        backgroundColor:(ctx, options) => {
          //using #5906d5 and  #db05bd
          let index = ctx.dataIndex;
          let value = ctx.dataset.data[index];
          let colors = ['#5906d5', '#db05bd'];
          return value > 0 ? colors[index] : 'rgba(0, 0, 0, 0)';
        },

      }]
      this.loadingService.hide()
    }, error => {
      this.loadingService.hide()
    }, () => {
      this.loadingService.hide()
    });
  }
  calcularPorcentaje(valor: number, total: number):number {
    return calcularPorcentajeFn(valor, total);
  }
  escenarios:any[]=[];
  contabilizados_escenarios:any[]=[];
  calculateDateRange(range: string): [string, string]  {
    return calculateDateRangeFn(range);
  };
  opSelected=0;
}
