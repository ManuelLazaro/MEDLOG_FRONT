import {
    Component,
    Input,
    OnInit
} from '@angular/core';
import {
    DatePipe,
    DecimalPipe,
    NgClass,
    NgStyle
} from "@angular/common";
import {
    Config
} from "@root/config";
import {
    DetalleSapDocumentosComponent
} from "@root/registrocpe/modules/analista/components/detalle/detalle-sap-documentos/detalle-sap-documentos.component";
import {
    DetalleAnalistaModel
} from "@root/registrocpe/modules/analista/models/AnalistaModel";
import {
    SumarFechasPipe
} from "@root/registrocpe/modules/analista/shared/pipes/sumar-fechas.pipe";
import {
    CalcularDiasPipe
} from "@root/registrocpe/modules/analista/shared/pipes/calcular-dias.pipe";
import {
    FormsModule
} from "@angular/forms";
import {
    AnalistaCommandService
} from "@root/registrocpe/modules/analista/service/analista-command.service";
import {
    LoadingService
} from "@root/main/shared/services/loading/loading.service";
import {
    SlickDataView,
    SlickGrid,
    SlickRowDetailView
} from "angular-slickgrid";
import {
    StateAnalistaService
} from "@root/registrocpe/modules/analista/service/state-analista.service";
import {
    AnalistaQueryService
} from "@root/registrocpe/modules/analista/service/analista-query.service";
import {
    SafeHtmlPipe
} from "@root/registrocpe/shared/pipes/safeHtmlPipe";
import {
    NzIconDirective
} from "ng-zorro-antd/icon";
import {
    CargarDocumentoComponent
} from "@root/configuracion/modules/entrenamiento/components/cargar-documento/cargar-documento.component";
import {
    DialogModule
} from "primeng/dialog";
import {
    SharedModule
} from "primeng/api";
import {
    LevantarRechazoModel
} from "@root/registrocpe/modules/analista/models/LevantarRechazoModel";

@Component({
    selector: 'app-contenido-detalle-analista',
    standalone: true,
    imports: [NgStyle, DetalleSapDocumentosComponent, SumarFechasPipe, CalcularDiasPipe, DatePipe, DecimalPipe, FormsModule, SafeHtmlPipe, NzIconDirective, DialogModule, SharedModule],
    providers: [AnalistaCommandService, AnalistaQueryService],
    templateUrl: './contenido-detalle-analista.component.html',
    styleUrl: './contenido-detalle-analista.component.scss'
})
export class ContenidoDetalleAnalistaComponent implements OnInit {
    @Input() data!: DetalleAnalistaModel;
    @Input() idEmail: any;
    montoTotalCalculado: number = 0;
    montoPorcentaje: number = 0;
    mostrarTablacuotas: boolean = true;
    mostrarTablaSap: boolean = true;
    mostrarTablaCalculado: boolean = true;
    porcentaje: number = 0;
    protected readonly Config = Config;
    mensajes_table: boolean = false;

    @Input() addon!: SlickRowDetailView;
    @Input() grid!: SlickGrid;
    @Input() dataView!: SlickDataView;
    visibleModal: boolean = false;
    motivo: any;
    importeFinal: any = "";

    constructor(private analistaCommandService: AnalistaCommandService,
        private analistaQueryService: AnalistaQueryService,
        private stateAnalistaService: StateAnalistaService,
        private loadingService: LoadingService) {
    }

    ngOnInit(): void {
        this.onChangePorcentaje();
    }

    validarDocumento() {
        this.loadingService.show()
        this.analistaCommandService.validarRecepcion(this.data.idEmail).subscribe(value => {
            console.log(value)
            // Agregamos un pequeño retraso para evitar interbloqueos en la base de datos
            setTimeout(() => {
                this.recargarData(this.data.datosXml.comprobante, this.data.datosXml.ruc, this.data.datosXml.purcharseCode)
            }, 3000);
        }, error => {
            console.log(error)
            this.loadingService.hide()
        })
    }
    recargarData(comprobante: string, ruc: string, codcompra: string) {
        this.stateAnalistaService.$state.next({
            comprobante,
            ruc,
            codcompra,
        })
    }

    validarSunat() {
        this.loadingService.show()
        this.analistaCommandService.validarSunat(this.data.idEmail).subscribe(value => {
            console.log(value)
            setTimeout(() => {
                this.recargarData(this.data.datosXml.comprobante, this.data.datosXml.ruc, this.data.datosXml.purcharseCode)
            }, 3000);
        }, error => {
            console.log(error)
            this.loadingService.hide();
        })
    }

    validacionSap() {
        this.loadingService.show()
        this.analistaCommandService.validarSap(this.data.idEmail, this.data.datosXml.comprobante).subscribe(value => {
            console.log(value)
            setTimeout(() => {
                this.recargarData(this.data.datosXml.comprobante, this.data.datosXml.ruc, this.data.datosXml.purcharseCode)
            }, 3000);
        }, error => {
            this.loadingService.hide();
        })
    }
    mensajes() {

    }

    onChangePorcentaje() {

        if (this.porcentaje != 0) {
            if (this.data.valsapcom.length > 0) {
                this.montoPorcentaje = Number(this.data.valsapcom[0].monto) * (Number(this.porcentaje) / 100);
                this.montoTotalCalculado = Number(this.data.valsapcom[0].monto) - this.montoPorcentaje;
                this.montoTotalCalculado = Number(this.montoTotalCalculado.toFixed(2));
            }

        } else {
            this.montoPorcentaje = 0;
            if (this.data.valsapcom.length > 0) {
                this.montoTotalCalculado = this.data.valsapcom[0].monto;
            }

        }

    }

    getNombre(etiqueta: string) {

        let largo = etiqueta.length;

        //add &bnsp; to the label to make it 30 characters long
        if (largo < 30) {
            let diff = 30 - largo;
            for (let i = 0; i < diff; i++) {
                etiqueta += "&nbsp;";
            }
        }
        return etiqueta;


    }

    eliminarRechazoManual() {
        //alert(this.data.idEmail)
        this.visibleModal = true;

    }

    lenvatarRechazo() {
        let id_email = this.data.idEmail;

        let payload: LevantarRechazoModel = {
            idEmail: id_email,
            motivo: this.motivo,
            comprobante: this.data.datosXml.comprobante,
            ruc: this.data.datosXml.ruc,
            codComprobante: this.data.datosXml.purcharseCode
        }
        this.loadingService.show();
        this.analistaCommandService.levantarRechazo(payload).subscribe(value => {
            this.analistaCommandService.validarSap(this.data.idEmail, this.data.datosXml.comprobante).subscribe(value => {
                this.recargarData(this.data.datosXml.comprobante, this.data.datosXml.ruc, this.data.datosXml.purcharseCode)

            })

        }, error => {
            this.loadingService.hide();
        })
    }
}
