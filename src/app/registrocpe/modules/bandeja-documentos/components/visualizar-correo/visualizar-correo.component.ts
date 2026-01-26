import {
    AfterViewInit,
    Component,
    OnDestroy,
    OnInit
} from '@angular/core';
import {
    ChipsModule
} from "primeng/chips";
import {
    Editor,
    NgxEditorModule,
    Toolbar
} from "ngx-editor";
import {
    PaginatorModule
} from "primeng/paginator";
import {
    FormBuilder,
    FormControl,
    FormGroup,
    ReactiveFormsModule,
    Validators
} from "@angular/forms";
import {
    ToastModule
} from "primeng/toast";
import {
    EnviarCorreoCommandService
} from "@root/registrocpe/shared/service/enviar-correo-command.service";
import {
    MessageService
} from "primeng/api";
import {
    LoadingService
} from "@root/main/shared/services/loading/loading.service";
import {
    DynamicDialogConfig,
    DynamicDialogRef
} from "primeng/dynamicdialog";
import * as ClassicEditor
    from "@ckeditor/ckeditor5-build-classic";
import {
    CKEditorModule
} from "@ckeditor/ckeditor5-angular";

@Component({
  selector: 'app-visualizar-correo',
  standalone: true,
    imports: [ToastModule, ChipsModule, CKEditorModule, ReactiveFormsModule, NgxEditorModule],
    providers: [MessageService],
  templateUrl: './visualizar-correo.component.html',
  styleUrl: './visualizar-correo.component.scss'
})
export class VisualizarCorreoComponent implements OnInit, AfterViewInit,OnDestroy  {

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

            idCorreo: new FormControl(this.data.idEmail, control => {

                control.disable();


                return control;
            }),

            destinatario: new FormControl(this.data.para, control => {

                control.disable();


                return control;
            }),
            cuerpoOculto: new FormControl(this.data.cuerpo, control => {

                control.disable();


                return control;
            }),
            correos_copia: new FormControl(this.data.copia, control => {

                control.disable();


                return control;
            }),
            asunto_correo: new FormControl(this.data.asunto, control => {

                control.disable();


                return control;
            })

        })

        this.chipsPara = this.data.para;
        this.chipsvalue = this.data.copia;

        console.log(ClassicEditor);

    }
    ngOnDestroy(): void {
        this.editor.destroy();
    }

    ngOnInit(): void {
        this.editor = new Editor();




    }

    ngAfterViewInit(): void {


    }



}
