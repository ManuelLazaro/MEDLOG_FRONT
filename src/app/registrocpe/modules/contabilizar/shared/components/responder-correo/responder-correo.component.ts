import {
    AfterViewInit,
    Component,
    OnDestroy,
    OnInit
} from '@angular/core';
import {
    ToastModule
} from "primeng/toast";
import {
    ChipsModule
} from "primeng/chips";

import {
    FormBuilder,
    FormControl,
    FormGroup,
    ReactiveFormsModule,
    Validators
} from "@angular/forms";
import {
    DynamicDialogConfig,
    DynamicDialogRef
} from "primeng/dynamicdialog";
import {
    LoadingService
} from "@root/main/shared/services/loading/loading.service";
import {
    MessageService
} from "primeng/api";


import * as ClassicEditor
    from '@ckeditor/ckeditor5-build-classic';
import {
    ContabilizacionService
} from "@root/registrocpe/modules/contabilizar/service/contabilizacion.service";
import {
    RechazoComprobanteModel
} from "@root/registrocpe/modules/contabilizar/models/RechazoComprobanteModel";
import {
    Editor,
    NgxEditorModule,
    Toolbar
} from "ngx-editor";
import {
    CKEditorModule
} from "@ckeditor/ckeditor5-angular";
import {
    DragDropModule
} from "primeng/dragdrop";
import {
    JpDraggableDialogDirective
} from "@root/registrocpe/shared/directives/jp-draggable-dialog.directive";

@Component({
    selector: 'app-responder-correo',
    standalone: true,
    imports: [ToastModule, ChipsModule, CKEditorModule, ReactiveFormsModule, NgxEditorModule, DragDropModule, JpDraggableDialogDirective],
    providers: [MessageService],
    templateUrl: './responder-correo.component.html',
    styleUrl: './responder-correo.component.scss'
})
export class ResponderCorreoComponent implements OnInit, AfterViewInit,OnDestroy {


    visible = false;
    para: string = ""
    asunto: string = ""
    editor!: Editor;
    idEmail: any = "";
    grupo: FormGroup;
    toolbar: Toolbar = [
        ['bold', 'italic'],
        ['underline', 'strike'],
        ['code', 'blockquote'],
        ['ordered_list', 'bullet_list'],
        [{ heading: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] }],
        ['link', 'image'],
        ['text_color', 'background_color'],
        ['align_left', 'align_center', 'align_right', 'align_justify'],
    ];
    data: any;
    chipsvalue: any = [];
    chipsPara: any = [];

    constructor(private builder: FormBuilder, private correoService: ContabilizacionService, private message: MessageService, private loading: LoadingService, public ref: DynamicDialogRef, public config: DynamicDialogConfig) {

        this.data = this.config.data;
        console.log(this.data);
        this.editor = new Editor();
        this.chipsPara = [this.data.para];
        this.grupo = this.builder.group({

            idCorreo: new FormControl(this.data.idEmail, Validators.required),
            cuerpoCorreo: new FormControl("", Validators.required),
            destinatario: new FormControl(this.data.para, Validators.required),
            cuerpoOculto: new FormControl("", Validators.required),
            correos_copia: new FormControl("", Validators.required),
            asunto_correo: new FormControl(this.data.asunto, Validators.required)

        })

        console.log(ClassicEditor);

    }

    ngOnInit(): void {
    }

    ngAfterViewInit(): void {


    }


    enviar() {

        this.loading.show();
        let rr = this.grupo.getRawValue();


        let payload:RechazoComprobanteModel={
            para:rr.destinatario,
            ruc:this.data.ruc,
            asunto:rr.asunto_correo,
            idEmail:this.data.idEmail,
            codComprobante:this.data.codComprobante,
            copia:rr.correos_copia,
            comprobante:this.data.comprobante,
            cuerpo:rr.cuerpoOculto,
            tipoRechazo:this.data.tipoRechazo

        }


        this.correoService.rechazar(payload).subscribe(value => {


            if (value.success) {
                this.message.add({
                    severity: 'success',
                    summary: value?.message,
                    key: 'test'
                });
                this.ref.close(true);
            } else {
                this.message.add({
                    severity: 'error',
                    summary: value?.message,
                    key: 'test'
                });
            }
            this.loading.hide();



        }, error => {

            this.message.add({
                severity: 'error',
                summary: error?.message,
                key: 'test'
            });
            this.loading.hide();
        })


    }
    ngOnDestroy() {
        this.editor.destroy();
    }
}
