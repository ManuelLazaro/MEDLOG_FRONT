import {
    AfterViewInit,
    ChangeDetectorRef,
    Component,
    ElementRef,
    OnDestroy,
    ViewChild
} from '@angular/core';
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
import {
    ColorHelper,
    LegendPosition
} from "@swimlane/ngx-charts";

@Component({
    selector: 'app-usuarios-contabilizaciones',
    templateUrl: './usuarios-contabilizaciones.component.html',
    styleUrl: './usuarios-contabilizaciones.component.scss'
})
export class UsuariosContabilizacionesComponent implements AfterViewInit,OnDestroy {
    data: any[] = [];
    dateRange = filtros;
    loading: boolean = true;

    cantidadDazzle = 0;
    cantidadNoDazzle = 0;
    usuarios: any[] = [];
    contabilizados_escenarios: any[] = [];
    opSelected = 0;


    single:any[]=[];
    view: any = [516, 300];
    legend: boolean = true;

    legendPosition: LegendPosition = LegendPosition.Right;

    colorScheme:any = "cool"

    maxValue=100;

    @ViewChild("chart")
    gauge!: any;

    ngOnDestroy() {
        clearInterval(this.intervalo);
        this.intervalo=null;
    }


    constructor(private metricasService: MetricasService, private loadingService: LoadingService,private cdr: ChangeDetectorRef) {

    }
    onResize(event:any) {

    }

    calcularMax(){
        this.usuarios.forEach(usuarios => {

            let cantidad= this.data.filter((item)=>item.usuario===usuarios).length;
            if(cantidad>this.maxValue){
                this.maxValue=cantidad;
            }
        })
        return this.maxValue;
    }

    ngAfterViewInit() {

        this.loadingService.show()
        this.metricasService.cargarMetricasUsuarioContabilizaciones('LAST_7_DAYS').subscribe((response) => {

            this.data = [...response.data]
            this.cantidadDazzle = response.data.filter(bb => bb.contabilizado_dazzle == 'X').length;
            this.cantidadNoDazzle = response.data.filter(bb => bb.contabilizado_dazzle != 'X').length;
            this.single = [...new Set(this.data.map((item)=>item.usuario))].map((usuario)=>{
                return {
                    name:usuario,
                    value:this.data.filter((item)=>item.usuario===usuario).length
                }
            })
            this.usuarios = [...new Set(response.data.map(bb => bb.usuario))].sort();

            let escenarios_datos = this.usuarios.map(value => {
                let datos_by_prefijo = this.data.filter((dato: any) => dato.usuario == value)
                return {
                    value: datos_by_prefijo.length,
                    valuenodazzle: datos_by_prefijo.filter(bb => bb.contabilizado_dazzle != 'X').length,
                    valuedazzle: datos_by_prefijo.filter(bb => bb.contabilizado_dazzle == 'X').length,
                    name: value
                };
            })
            escenarios_datos.sort((a, b) => {
                return b.value - a.value;
            })
            this.single.sort((a, b) => {
                return b.value - a.value;
            });

            this.usuarios.forEach(usuarios => {

                let cantidad= this.data.filter((item)=>item.usuario===usuarios).length;
                if(cantidad>this.maxValue){
                    this.maxValue=cantidad;
                }
            })


            this.contabilizados_escenarios = [...escenarios_datos];
            this.loading = false;
            this.loadingService.hide()

          try {
              this.intervalo = setInterval(() => {
                  this.cdr.detectChanges()

                  this.view = [this.gauge.chartElement.nativeElement.offsetWidth / 1.15, 300];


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

    private intervalo: any;

    ngAfterViewChecked() {

    }


    cambiarRango(dato: any) {

        this.loadingService.show()
        this.metricasService.cargarMetricasUsuarioContabilizaciones(dato).subscribe((response) => {
            this.data = [...response.data]

            this.cantidadDazzle = response.data.filter(bb => bb.contabilizado_dazzle == 'X').length;
            this.cantidadNoDazzle = response.data.filter(bb => bb.contabilizado_dazzle != 'X').length;

            this.usuarios = [...new Set(response.data.map(bb => bb.usuario))].sort();
            this.single = [...new Set(this.data.map((item)=>item.usuario))].map((usuario)=>{
                return {
                    name:usuario,
                    value:this.data.filter((item)=>item.usuario===usuario).length
                }
            })
            let escenarios_datos = this.usuarios.map(value => {
                let datos_by_prefijo = this.data.filter((dato: any) => dato.usuario == value)
                return {
                    value: datos_by_prefijo.length,
                    valuenodazzle: datos_by_prefijo.filter(bb => bb.contabilizado_dazzle != 'X').length,
                    valuedazzle: datos_by_prefijo.filter(bb => bb.contabilizado_dazzle == 'X').length,
                    name: value

                };
            })

            this.single.sort((a, b) => {
                return b.value - a.value;
            });

            escenarios_datos.sort((a, b) => {
                return b.value - a.value;
            })

            this.usuarios.forEach(usuarios => {

                let cantidad= this.data.filter((item)=>item.usuario===usuarios).length;
                if(cantidad>this.maxValue){
                    this.maxValue=cantidad;
                }
            })


            this.contabilizados_escenarios = [...escenarios_datos];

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
}
