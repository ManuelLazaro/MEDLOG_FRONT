import {
    Component,
    effect,
    signal,
    WritableSignal
} from '@angular/core';
import {
    TituloPaginaComponent
} from "@root/registrocpe/shared/components/titulo-pagina/titulo-pagina.component";
import {
    tituloAnalista
} from "@root/registrocpe/modules/analista/shared/constantes/titulo-analista";
import {
    FiltrosAnalistaComponent
} from "@root/registrocpe/modules/analista/components/filtros-analista/filtros-analista.component";
import {
    ReporteAnalistaComponent
} from "@root/registrocpe/modules/analista/components/reporte-analista/reporte-analista.component";
import {
    AnalistaQueryService
} from "@root/registrocpe/modules/analista/service/analista-query.service";
import {
    StateAnalistaService
} from "@root/registrocpe/modules/analista/service/state-analista.service";
import {
    AnalistaModel,
    EmpresasAnalistaModel,
    MensajeAnalistaModel
} from "@root/registrocpe/modules/analista/models/AnalistaModel";
import moment
    from "moment-timezone";
import {
    LoadingService
} from "@root/main/shared/services/loading/loading.service";

@Component({
    selector: 'app-analista',
    standalone: true,
    imports: [TituloPaginaComponent, FiltrosAnalistaComponent, ReporteAnalistaComponent],
    providers: [AnalistaQueryService],
    templateUrl: './analista.component.html',
    styleUrl: './analista.component.scss'
})
export class AnalistaComponent {
    fecha!: WritableSignal<{
        desde: string;
        hasta: string;
        ruc: string[];

    }>;
    //this.temp = [...datamap];
    dataSignal: WritableSignal<AnalistaModel[]> = signal([]);
    tempSignal: WritableSignal<AnalistaModel[]> = signal([]);
    filterSignal: WritableSignal<boolean> = signal(true);
    filterListSignal: WritableSignal<any[]> = signal([]);
    mensajetable = "Mostrando registros del 0 al 0 de un total de  0 Registros";
    //datos de los filtros

    sociedades: any[] = [];
    notas: any[] = [];
    escenarios: any[] = [];
    formas_pago: any[] = [];
    sociedadesEmpresa: EmpresasAnalistaModel[] = [];
    mensajes: MensajeAnalistaModel[] = [];
    //titulo de la pagina
    protected readonly tituloAnalista = tituloAnalista;


    constructor(private analistaService: AnalistaQueryService, private loadingService: LoadingService, private stateAnalistaService: StateAnalistaService) {
        this.analistaService.getEmpresasAnalista().subscribe(value => {
            this.sociedadesEmpresa = value.data;
        })
        this.analistaService.getMensajes().subscribe(value => {
            this.mensajes = value.data;
        })
        let date = new Date();
        //date.setFullYear(date.getFullYear() - 1);
        //current date minus 3 months
        date.setMonth(date.getMonth() - 3);


        const today = new Date().toISOString().split('T')[0];
        const ini = date.toISOString().split('T')[0]
        this.fecha = signal({
            desde: moment(ini, 'YYYY-MM-DD').format('DD/MM/YYYY'),
            hasta: moment(today, 'YYYY-MM-DD').format('DD/MM/YYYY'),
            ruc: []
        })
        effect(() => {
            if (this.fecha().desde !== '' && this.fecha().hasta !== '') {
                this.cargarInformacion()
            }
        });

    }

    cargarInformacion() {
        this.loadingService.show();
        this.analistaService.getAnalista(this.fecha().desde, this.fecha().hasta, this.fecha().ruc).subscribe(value => {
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
                return value1.abbreviation + " - " + value1.rsocial
            }))];
            this.notas = [...new Set(value.data.filter(value1 => value1.codigoNota != null).map(val => val.codigoNota + "-" + val.descripcionNota))].map(value1 => {
                return {
                    codigo: value1.split("-")[0],
                    descripcion: value1.split("-")[1]
                }
            })

            this.escenarios = [...new Set(value.data.map(value1 => value1.prefix))].filter(a => a != null && a !== '').sort();

            this.formas_pago = [...new Set(value.data.map(value1 => {
                return value1.metodoPago
            }))];

            const existMessage = [...new Set(value.data.map(value1 => {
                return value1.mensaje
            }))].sort();

            //filter message only exists in the list existMessage
            this.mensajes = this.mensajes.filter(value1 => {
                return existMessage.includes(value1.codigo)
            });
            console.log(this.mensajes)

            this.loadingService.hide();

        }, error => {
            this.loadingService.hide();
        }, () => {
            this.loadingService.hide();
        })
    }

    onItemUpdated(updatedItem: AnalistaModel): void {
        const currentData = this.dataSignal();
        const index = currentData.findIndex(i => i.id === updatedItem.id || String(i.id) === String(updatedItem.id));
        if (index !== -1) {
            const newData = [...currentData];
            newData[index] = updatedItem;
            this.dataSignal.set(newData);
            console.log(`[Analista] dataSignal updated for ID ${updatedItem.id} with prefix: ${updatedItem.prefix}`);
        } else {
            console.warn(`[Analista] Item ID ${updatedItem.id} not found in dataSignal`);
        }
    }

}
