import {
    Component,
    effect,
    OnInit,
    signal,
    WritableSignal
} from '@angular/core';
import {
    FiltrosAnalistaComponent
} from "@root/registrocpe/modules/analista/components/filtros-analista/filtros-analista.component";
import {
    ReporteAnalistaComponent
} from "@root/registrocpe/modules/analista/components/reporte-analista/reporte-analista.component";
import {
    TituloPaginaComponent
} from "@root/registrocpe/shared/components/titulo-pagina/titulo-pagina.component";
import {
    EmpresasAnalistaModel,
    MensajeAnalistaModel
} from "@root/registrocpe/modules/analista/models/AnalistaModel";
import {
    LoadingService
} from "@root/main/shared/services/loading/loading.service";
import {
    ReportesQueryService
} from "@root/registrocpe/modules/reportes/service/reportes-query.service";
import {
    ReporteGeneralModel
} from "@root/registrocpe/modules/reportes/models/ReporteGeneralModel";
import {
    ReporteGeneralTablaComponent
} from "@root/registrocpe/modules/reportes/components/reporte-general-tabla/reporte-general-tabla.component";
import {
    FiltroReporteGeneralComponent
} from "@root/registrocpe/modules/reportes/components/filtro-reporte-general/filtro-reporte-general.component";

@Component({
    selector: 'app-reporte-general',
    standalone: true,
    imports: [FiltrosAnalistaComponent, ReporteAnalistaComponent, TituloPaginaComponent, ReporteGeneralTablaComponent, FiltroReporteGeneralComponent],
    templateUrl: './reporte-general.component.html',
    providers:[ReportesQueryService,LoadingService],
    styleUrl: './reporte-general.component.scss'
})
export class ReporteGeneralComponent implements OnInit{
    fecha!: WritableSignal<{
        desde: string;
        hasta: string;
        ruc: string[];

    }>;
//this.temp = [...datamap];
    dataSignal: WritableSignal<ReporteGeneralModel[]> = signal([]);
    tempSignal: WritableSignal<ReporteGeneralModel[]> = signal([]);
    filterSignal: WritableSignal<boolean> = signal(true);
    filterListSignal: WritableSignal<any[]> = signal([]);
    mensajetable = "Mostrando registros del 0 al 0 de un total de  0 Registros";
    //datos de los filtros

    sociedades: any[] = [];
    escenarios: any[] = [];
    formas_pago: any[] = [];
    sociedadesEmpresa: EmpresasAnalistaModel[] = [];
    mensajes: MensajeAnalistaModel[] = [];
    //titulo de la pagina
    protected readonly tituloAnalista = {
        titulo: "Reporte SIRE Compras",
        e: ""
    };


    constructor(private reportesQueryService: ReportesQueryService, private loadingService: LoadingService) {



    }
    ngOnInit() {
        this.cargarInformacion()
    }

    cargarInformacion() {
        this.loadingService.show();
        this.reportesQueryService.cargarReporteGeneral().subscribe(value => {
            this.dataSignal.set(value.data)
            this.tempSignal.set([...value.data])
            if (value.data.length == 0) {
                this.mensajetable = `Mostrando registros del 0 al ${this.dataSignal().length} de un total de  ${this.dataSignal().length} Registros`
            } else {
                this.mensajetable = `Mostrando registros del 1 al ${this.dataSignal().length} de un total de  ${this.dataSignal().length} registros`
            }
            this.filterSignal.update(value => {
                return false
            })
            this.sociedades = [...new Set(value.data.map(value1 => {
                return value1.sociedad + " - " + value1.rsocial
            }))];
            this.loadingService.hide();

        }, error => {
            this.loadingService.hide();
        }, () => {
            this.loadingService.hide();
        })
    }
}
