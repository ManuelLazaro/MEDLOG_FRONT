import {
    AfterViewInit,
    Component,
    Input,
    OnDestroy,
    OnInit
} from '@angular/core';
import { CKEditorModule } from '@ckeditor/ckeditor5-angular';
import {
    ChipsModule
} from "primeng/chips";
import {
    FormBuilder,
    FormControl,
    FormGroup,
    FormsModule,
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
    JsonPipe
} from "@angular/common";
import * as ClassicEditor
    from "@ckeditor/ckeditor5-build-classic";
import {
    Editor,
    NgxEditorModule,
    Toolbar
} from "ngx-editor";

@Component({
    selector: 'app-edicion-correo-automatica',
    standalone: true,
    imports: [CKEditorModule, ChipsModule, ReactiveFormsModule, ToastModule, JsonPipe, NgxEditorModule, FormsModule],
    providers: [MessageService],

    templateUrl: './edicion-correo-automatica.component.html',
    styleUrl: './edicion-correo-automatica.component.scss'
})
export class EdicionCorreoAutomaticaComponent implements AfterViewInit,OnInit,OnDestroy{


    @Input() status:boolean=true;





    @Input()
    data: any = {};
    para: string = ""
    asunto: string = ""
    editor!: Editor;
    idEmail: any = "";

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


    grupo: FormGroup;




    constructor(private builder: FormBuilder, private correoService: EnviarCorreoCommandService, private message: MessageService, private loading: LoadingService) {


        this.data = {};


        this.grupo = this.builder.group({

            idCorreo: new FormControl(this.data.idEmail, Validators.required),
            cuerpoCorreo: new FormControl("", Validators.required),
            cuerpoOculto: new FormControl("", control => {
                if(this.status){
                    control.disable();

                }else{
                }

                return control;
            }),
            correos_copia: new FormControl("", control => {
                if(this.status){
                    control.disable();
                }else{
                }
                return control;
            }),
            asunto_correo: new FormControl(this.data.asunto, control => {
                if(this.status){
                    control.disable();
                }else{
                }
                return control;
            })

        })
        this.grupo.controls['cuerpoOculto'].valueChanges.subscribe(value => {
            this.data.body = value;
        })
        this.grupo.controls['correos_copia'].valueChanges.subscribe(value => {
            this.data.cc = value;
        });
        this.grupo.controls['asunto_correo'].valueChanges.subscribe(value => {
            this.data.subject = value;
        });




    }

    ngOnDestroy(): void {
        this.editor.destroy();
    }

    ngOnInit(): void {

        this.editor = new Editor();
        this.grupo.controls['correos_copia'].setValue(this.data.cc);
        this.grupo.controls['asunto_correo'].setValue(this.data.subject);
        if(this.data.body==null){
            this.grupo.controls['cuerpoOculto'].setValue("");
        }else {
            this.grupo.controls['cuerpoOculto'].setValue(this.data.body);
        }



        //disable all controls
        if(this.status){
            this.grupo.controls['correos_copia'].disable();
            this.grupo.controls['asunto_correo'].disable();
            this.grupo.controls['cuerpoOculto'].disable();
            /*this.configuration.readOnly=true;*/


        }else{
            this.grupo.controls['correos_copia'].enable();
            this.grupo.controls['asunto_correo'].enable();
            this.grupo.controls['cuerpoOculto'].enable();
            /*this.configuration.readOnly=false;*/

        }




    }

    ngAfterViewInit(): void {




    }


    enviar() {



    }
}
