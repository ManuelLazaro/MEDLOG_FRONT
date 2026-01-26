import {
    Component,
    effect,
    Input,
    OnInit,
    signal,
    WritableSignal
} from '@angular/core';
import {
    Correo,
    DetalleCorreoModel
} from "@root/registrocpe/modules/bandeja-documentos/models/DetalleCorreoModel";
import {
    EnviarCorreoCommandService
} from "@root/registrocpe/shared/service/enviar-correo-command.service";
import {
    Config
} from "@root/config";
import {
    JsonPipe,
    NgClass,
    NgIf,
    NgStyle
} from "@angular/common";
import {
    LoadingService
} from "@root/main/shared/services/loading/loading.service";
import {
    DialogService
} from "primeng/dynamicdialog";
import {
    ResponderCorreoComponent
} from "@root/registrocpe/modules/bandeja-documentos/components/responder-correo/responder-correo.component";
import {
    BandejaQueryService
} from "@root/registrocpe/modules/bandeja-documentos/service/bandeja-query.service";
import {
    SafePdfPipe
} from "@root/registrocpe/shared/pipes/safe-pdf.pipe";
import {
    SafeHtmlPipe
} from "@root/registrocpe/shared/pipes/safeHtmlPipe";
import {
    VisualizarCorreoComponent
} from "@root/registrocpe/modules/bandeja-documentos/components/visualizar-correo/visualizar-correo.component";

@Component({
    selector: 'app-detalle-correo',
    standalone: true,
    imports: [JsonPipe, NgClass, SafePdfPipe, SafeHtmlPipe, NgIf, NgStyle,],
    providers:[DialogService],
    templateUrl: './detalle-correo.component.html',
    styleUrl: './detalle-correo.component.scss',

})
export class DetalleCorreoComponent implements OnInit {

    @Input() trigger: WritableSignal<number> = signal(0);
    finishload: boolean = false;
    data!: DetalleCorreoModel;
    protected readonly Config = Config;
    protected readonly Object = Object;

    constructor(private service: BandejaQueryService,
                private loadingService: LoadingService,
                private dialog: DialogService) {

        effect(() => {

            if (this.trigger() != 0) {
                this.loadingService.show()
                this.service.detalleCorreo(this.trigger()).subscribe(value => {
                    this.finishload = true;
                    this.data = value.data;
                    this.loadingService.hide()
                }, error => {
                    this.loadingService.hide()
                }, () => {
                    this.loadingService.hide()
                })
            }


        });

    }
    formatdata(text:any){

        return text.replaceAll('\\n', '<br>');
    }

    ngOnInit(): void {

    }

    responder() {
        let dynamicDialogRef = this.dialog.open(ResponderCorreoComponent, {

            data: {


                para: this.data.envia,
                asunto:this.data.asunto,
                idEmail: this.trigger()

            },
            style: {
                maxHeight: '100%', background: 'white',
                width: '800px',padding:0
            },
            showHeader: true,
            closeOnEscape: true,
            closable: true,
            modal: true,
            baseZIndex: -1,
            dismissableMask: true,
            rtl: true,
        });
        let newVar = this.dialog.dialogComponentRefMap.get(dynamicDialogRef);
        // @ts-ignore
        newVar.changeDetectorRef.detectChanges();

        dynamicDialogRef.onClose.subscribe(value => {

            let newVar = this.dialog.dialogComponentRefMap.get(dynamicDialogRef);
            // @ts-ignore
            newVar.changeDetectorRef.detectChanges();

        })
    }

    mostrarCorreo(correo: Correo) {
        let dynamicDialogRef = this.dialog.open(VisualizarCorreoComponent, {

            data: {


                para: correo.para,
                asunto:correo.asunto,
                idEmail: 0,
                cuerpo:correo.cuerpo,
                copia:correo.copia

            },
            style: {
                maxHeight: '100%', background: 'white',
                width: '800px',padding:0
            },
            showHeader: true,
            closeOnEscape: true,
            closable: true,
            modal: true,
            baseZIndex: -1,
            dismissableMask: true,
            rtl: true,
        });
        let newVar = this.dialog.dialogComponentRefMap.get(dynamicDialogRef);
        // @ts-ignore
        newVar.changeDetectorRef.detectChanges();

        dynamicDialogRef.onClose.subscribe(value => {

            let newVar = this.dialog.dialogComponentRefMap.get(dynamicDialogRef);
            // @ts-ignore
            newVar.changeDetectorRef.detectChanges();

        })
    }
}
