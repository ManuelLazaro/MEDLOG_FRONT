import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  Input,
  OnDestroy,
  ViewChild
} from '@angular/core';
import {
  filtros
} from "@root/registrocpe/modules/metricas/shared/const/filtros";
import {
  LegendPosition
} from "@swimlane/ngx-charts";
import {
  MetricasService
} from "@root/registrocpe/modules/metricas/service/metricas.service";
import {
  LoadingService
} from "@root/main/shared/services/loading/loading.service";
import {
  agruparPorPendientes,
  calcularMayorDiferencia,
  calcularPorcentajeFn,
  calcularPromedioTotal,
  calcularTiempos,
  calculateDateRangeFn,
  formatearTiempo
} from "@root/registrocpe/modules/metricas/service/calculateDateRangeFn";
import moment
  from "moment-timezone";


@Component({
  selector: 'app-promedios',
  templateUrl: './promedios.component.html',
  styleUrl: './promedios.component.scss'
})
export class PromediosComponent implements AfterViewInit,OnDestroy {


  @Input()
  op:number=0;

  data: any[] = [];
  data2:any[]=[];
  dateRange = filtros;
  loading: boolean = true;

  fechaActual=""

  cantidadDazzle = 0;
  cantidadNoDazzle = 0;
  usuarios: any[] = [];
  contabilizados_escenarios: any[] = [];
  opSelected = 0;

  tituloPromedio="";

  mayorfecha=""

  single:any[]=[];
  single2:any[]=[];
  view: any = [500, 300];
  view2: any = [516, 150];
  legend: boolean = true;

  legendPosition: LegendPosition = LegendPosition.Right;

  colorScheme:any = {
    domain:["#84ed84","#ed8484","#597af7"]
  }
  colorScheme2:any = {
    domain:["#84ed84","#FFFF00","#FFC200","#ed8484"]
  }
  schemeType:any="ordinal";
  maxValue=100;


  @ViewChild("chart")
  gauge!: any;

  @ViewChild("chart2")
  gauge2!: any;

  private intervalo: any;
  private intervalo2: any;
  ngOnDestroy() {
    clearInterval(this.intervalo);
    this.intervalo=null;

    clearInterval(this.intervalo2);
    this.intervalo2=null;
  }



  constructor(private metricasService: MetricasService, private loadingService: LoadingService,private cdr: ChangeDetectorRef) {

  }
  onResize(event:any) {
    this.view = [event.target.innerWidth / 3.8, 300];
  }

  ngAfterViewInit() {

    this.fechaActual=moment(new Date()).format("DD/MM/YYYY")

    this.loadingService.show()
    this.metricasService.cargarMetricasTiemposContabilizacion('ALL').subscribe((response) => {

      this.data = [...response.data.promedio]
      let datosUsuario=calcularTiempos(response.data.promedio)
      this.single=datosUsuario.map(value => {
        return {
          name:value.usuario,
          series:[
              {
            name:"Temprano",
            value:value.valorMinimo,
                label:value.tiempoMinimo
          },
            {
              name:"Tardío",
              value:value.valorMaximo,
              label:value.tiempoMaximo
            },
            {
              name:"Promedio",
              value:value.valorPromedio,
              label:value.tiempoPromedio
            }
          ]
        }
      })
      this.tituloPromedio=calcularPromedioTotal(response.data.promedio)

      this.data2=[...response.data.pendientes]
      console.log(this.data2.length)
      let datospendientes=agruparPorPendientes(response.data.pendientes)
      this.single2=[
          {
        name:"7 dias ",
            value:datospendientes.dias7.length,
      },
        {
          name:"14 dias ",
          value:datospendientes.dias14.length,
        },
        {
          name:"21 dias ",
          value:datospendientes.dias21.length,
        },
        {
          name:"mayor a 21 dias ",
          value:datospendientes.mayor21.length,
        }
      ]

      console.log(calcularMayorDiferencia(response.data.pendientes))
      this.mayorfecha=formatearTiempo(calcularMayorDiferencia(response.data.pendientes))

      this.loading = false;
      this.loadingService.hide()

      try {
        this.intervalo = setInterval(() => {
          this.cdr.detectChanges()
          console.log(this.gauge2)
          try {
            this.view = [this.gauge.chartElement.nativeElement.offsetWidth / 1, 300];
          }catch (e){

          }
          try {
            this.view2 = [this.gauge2.chartElement.nativeElement.offsetWidth / 1.08, 150];
          }catch (e){

          }


        }, 100);
      }catch (e){
        console.log(e)
      }

    }, error => {
      this.loadingService.hide()
    }, () => {
      this.loadingService.hide()
    });


  }

  cambiarRango(dato: any) {

    this.loadingService.show()
    this.metricasService.cargarMetricasTiemposContabilizacion(dato).subscribe((response) => {
      this.data = [...response.data.promedio]

      let datosUsuario=calcularTiempos(response.data.promedio)
      console.log(datosUsuario)

      this.single=datosUsuario.map(value => {
        return {
          name:value.usuario,
          series:[
            {
              name:"Temprano",
              value:value.valorMinimo,
              label:value.tiempoMinimo
            },
            {
              name:"Tardio",
              value:value.valorMaximo,
              label:value.tiempoMaximo
            },
            {
              name:"Promedio",
              value:value.valorPromedio,
              label:value.tiempoPromedio
            }
          ]
        }
      })
      this.tituloPromedio=calcularPromedioTotal(response.data.promedio)

      this.data2=[...response.data.pendientes]
      let datospendientes=agruparPorPendientes(response.data.pendientes)
      this.single2=[
        {
          name:"7 dias ",
          value:datospendientes.dias7.length,
        },
        {
          name:"14 dias ",
          value:datospendientes.dias14.length,
        },
        {
          name:"21 dias ",
          value:datospendientes.dias21.length,
        },
        {
          name:"mayor a 21 dias ",
          value:datospendientes.mayor21.length,
        }
      ]
      this.mayorfecha=formatearTiempo(calcularMayorDiferencia(response.data.pendientes))
      this.loading = false;
      this.loadingService.hide()
    }, error => {
      this.loadingService.hide()
    }, () => {
      this.loadingService.hide()
    });
  }

  calcularPorcentaje(valor: number, total: number): number {
    return calcularPorcentajeFn(valor, total);
  }

  calculateDateRange(range: string): [string, string] {
    return calculateDateRangeFn(range);
  };
  formatDataLabel(value:any )
  {
    return formatearTiempo(value);
  }

  protected readonly formatearTiempo = formatearTiempo;
}
