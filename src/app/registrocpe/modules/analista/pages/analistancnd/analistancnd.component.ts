import {
    Component,
    effect,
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
  AnalistaModel, AnalistaNCNDModel,
  EmpresasAnalistaModel,
  MensajeAnalistaModel
} from "@root/registrocpe/modules/analista/models/AnalistaModel";
import {
    AnalistaQueryService
} from "@root/registrocpe/modules/analista/service/analista-query.service";
import {
    LoadingService
} from "@root/main/shared/services/loading/loading.service";
import moment
    from "moment-timezone";
import {
    tituloAnalista
} from "@root/registrocpe/modules/analista/shared/constantes/titulo-analista";
import {
    ReporteAnalistaNcndComponent
} from "@root/registrocpe/modules/analista/components/reporte-analista-ncnd/reporte-analista-ncnd.component";
import {
    FiltrosAnalistaNcndComponent
} from "@root/registrocpe/modules/analista/components/filtros-analista-ncnd/filtros-analista-ncnd.component";
import {
    DecimalPipe
} from "@angular/common";

@Component({
    selector: 'app-analistancnd',
    standalone: true,
    imports: [TituloPaginaComponent, FiltrosAnalistaComponent, ReporteAnalistaComponent, ReporteAnalistaNcndComponent, FiltrosAnalistaNcndComponent],
    providers: [AnalistaQueryService],
    templateUrl: './analistancnd.component.html',
    styleUrl: './analistancnd.component.scss'
})
export class AnalistancndComponent {
    fecha!: WritableSignal<{
        desde: string;
        hasta: string;
        ruc: string[];

    }>;
//this.temp = [...datamap];
    dataSignal: WritableSignal<AnalistaNCNDModel[]> = signal([]);
    tempSignal: WritableSignal<AnalistaNCNDModel[]> = signal([]);
    filterSignal: WritableSignal<boolean> = signal(true);
    filterListSignal: WritableSignal<any[]> = signal([]);
    mensajetable = "Mostrando registros del 0 al 0 de un total de  0 Registros";
    //datos de los filtros
    umbral: any[] = [];
    sociedades: any[] = [];
    notas: any[] = [];

    notadb: any[] = [];

    escenarios: any[] = [];
    formas_pago: any[] = [];
    sociedadesEmpresa: EmpresasAnalistaModel[] = [];
    mensajes: MensajeAnalistaModel[] = [];
    //titulo de la pagina
    protected readonly tituloAnalista = {
        ...tituloAnalista,
        titulo: "Analista Nota Débito y Crédito",
    };


    constructor(private analistaService: AnalistaQueryService, private loadingService: LoadingService) {
        this.analistaService.getEmpresasAnalista().subscribe(value => {
            this.sociedadesEmpresa = value.data;
        })
        this.analistaService.getMensajes().subscribe(value => {
            this.mensajes = value.data;
        })
        let date = new Date();
        date.setFullYear(date.getFullYear() - 2);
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

    ordenarComprobantes(datos: any[]): any[] {
        // Crear un mapa para los comprobantes "01" usando "comprobante" como clave
        const comprobantes01 = new Map<string, any>();

        datos.forEach((item) => {
            if (item.codComprobante === "01") {
                comprobantes01.set(item.comprobante, item);
            }
        });

        // Lista ordenada final
        const resultado: any[] = [];

        // Set de comprobantes "01" que son referenciados por un 07 o 08
        const comprobantesReferenciados = new Set(datos
            .filter((item) => item.codComprobante === "07" || item.codComprobante === "08")
            .map((item) => item.referencia));

        // Iterar sobre cada comprobante "01" y agrupar sus relacionados
        comprobantes01.forEach((comp01) => {
            // Filtrar los 07 y 08 que referencian este "01" y tienen el mismo RUC
            const relacionados = datos.filter((item) => (item.codComprobante === "07" || item.codComprobante === "08") && item.referencia === comp01.comprobante && item.ruc === comp01.ruc // Verificación de RUC
            );

            // Agregar solo si hay relacionados (es decir, si el 01 es referenciado)
            if (relacionados.length > 0) {
                comp01.codigoNota = relacionados[0].codigoNota;
                //comp01.prefix=relacionados[0].prefix;
                comp01.referencia = relacionados[0].comprobante;
                comp01.tiponuevo = relacionados[0].codComprobante;
                comp01.umbral = Math.abs(comp01.importeSinIgv - relacionados[0].importeSinIgv).toFixed(2);
                comp01.par = true;
                comp01.parestado=relacionados[0].statusFinal;
                relacionados.forEach((rel) => {
                    rel.par = true;
                    rel.umbral = Math.abs(comp01.importeSinIgv - rel.importeSinIgv).toFixed(2)
                });
                resultado.push(...relacionados, comp01);
            }
        });

        // Agregar los comprobantes 07 y 08 que no tienen relación con un "01"
        const sinRelacion = datos.filter((item) => (item.codComprobante === "07" || item.codComprobante === "08") && !comprobantes01.has(item.referencia) // No están relacionados con un 01
        );

        resultado.push(...sinRelacion);

        return resultado;
    }

    cargarInformacion() {
        this.loadingService.show();
        this.analistaService.getAnalistaNCND(this.fecha().desde, this.fecha().hasta, this.fecha().ruc).subscribe(value => {
            value.data = this.ordenarComprobantes(value.data)
            this.dataSignal.set(this.ordenarComprobantes(value.data))
            this.tempSignal.set([...this.ordenarComprobantes(value.data)])

            if (value.data.length == 0) {
                this.mensajetable = `Mostrando registros del 0 al ${this.dataSignal().filter(b => b.codComprobante != '01').length} de un total de  ${this.dataSignal().filter(b => b.codComprobante != '01').length} Registros`
            } else {
                this.mensajetable = `Mostrando registros del 1 al ${this.dataSignal().filter(b => b.codComprobante != '01').length} de un total de  ${this.dataSignal().filter(b => b.codComprobante != '01').length} registros`
            }

            this.filterSignal.update(value => {
                return false
            })
            this.sociedades = [...new Set(value.data.map(value1 => {
                return value1.abbreviation + " - " + value1.rsocial
            }))];
            this.notas = [...new Set(value.data.filter(aa => aa.tipoNota == "07").filter(value1 => value1.codigoNota != null).map(val => val.codigoNota + "-" + val.descripcionNota))].map(value1 => {
                return {
                    codigo: value1.split("-")[0],
                    descripcion: value1.split("-")[1]
                }
            })
            this.notadb = [...new Set(value.data.filter(aa => aa.tipoNota == "08").filter(value1 => value1.codigoNota != null).map(val => val.codigoNota + "-" + val.descripcionNota))].map(value1 => {
                return {
                    codigo: value1.split("-")[0],
                    descripcion: value1.split("-")[1]
                }
            })

            this.escenarios = [...new Set(value.data.map(value1 => {
                if (value1.prefix == "") {
                    return null;
                }
                if (value1.prefix == null) {
                    return null;
                }
                return value1.prefix
            }))].filter(a => a != null).sort();

            this.formas_pago = [...new Set(value.data.map(value1 => {
                return value1.metodoPago
            }))];

            this.umbral = [...new Set(this.ordenarComprobantes(value.data).filter(b=>Number(b.umbral)>0).map(value1 => {
                if (value1.prefix == "L13") {
                    return Number(value1.umbral).toFixed(2)

                } else {
                    return null;
                }

            }).filter(b => b != null).sort())];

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

}
