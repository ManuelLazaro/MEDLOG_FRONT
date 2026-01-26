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
import {
    EnviarCorreoCommandService
} from "@root/registrocpe/shared/service/enviar-correo-command.service";
import { CKEditorModule } from '@ckeditor/ckeditor5-angular';

import * as ClassicEditor from '@ckeditor/ckeditor5-build-classic';
import {
    Editor,
    NgxEditorModule,
    Toolbar
} from "ngx-editor";

@Component({
    selector: 'app-responder-correo',
    standalone: true,
    imports: [ToastModule, ChipsModule, CKEditorModule, ReactiveFormsModule, NgxEditorModule],
    providers: [MessageService,EnviarCorreoCommandService],
    templateUrl: './responder-correo.component.html',
    styleUrl: './responder-correo.component.scss'
})
export class ResponderCorreoComponent implements OnInit, AfterViewInit,OnDestroy {


    visible = false;


    para: string = ""


    asunto: string = ""

    editor!: Editor;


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
    chipsPara: any = [];

    idEmail: any = "";

    grupo: FormGroup;

    data: any;
    chipsvalue: any = [];

    constructor(private builder: FormBuilder, private correoService: EnviarCorreoCommandService, private message: MessageService, private loading: LoadingService, public ref: DynamicDialogRef, public config: DynamicDialogConfig) {


        this.data = this.config.data;

        console.log(this.data);

        this.grupo = this.builder.group({

            idCorreo: new FormControl(this.data.idEmail, Validators.required),
            cuerpoCorreo: new FormControl("", Validators.required),
            destinatario: new FormControl(this.data.para, Validators.required),
            cuerpoOculto: new FormControl("", Validators.required),
            correos_copia: new FormControl("", Validators.required),
            asunto_correo: new FormControl(this.data.asunto, Validators.required)

        })

        this.chipsPara = [this.data.para];



    }
    ngOnDestroy(): void {
        this.editor.destroy();
    }

    ngOnInit(): void {
        this.editor = new Editor();

        console.log(this.idEmail)
        console.log(this.para)
        console.log(this.asunto);


    }

    ngAfterViewInit(): void {


    }


    enviar() {

        console.log(this.grupo.getRawValue())
        console.log(this.editor)

        this.loading.show()


        let payload={
            para: this.grupo.getRawValue().destinatario,
            copia: this.grupo.getRawValue().correos_copia,
            copiaOculta: [],
            asunto: this.grupo.getRawValue().asunto_correo,
            mensaje: this.grupo.getRawValue().cuerpoOculto,
            idEmail: this.grupo.getRawValue().idCorreo
        }
        console.log(payload)
        this.correoService.enviarCorreoRecepcionManual(payload).subscribe(value => {
            if(value.success){
                alert("Correo enviado correctamente")
            }else{
                alert("Error al enviar correo")
            }

            this.loading.hide()
            this.ref.close()
        })

    }
}
