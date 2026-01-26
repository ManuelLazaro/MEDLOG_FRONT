import { Component } from '@angular/core';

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
    CKEditorModule
} from "@ckeditor/ckeditor5-angular";
import {
    ToastModule
} from "primeng/toast";
import * as ClassicEditor
    from "@ckeditor/ckeditor5-build-classic";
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
import {
    NzInputDirective
} from "ng-zorro-antd/input";
import {
    SafeHtmlPipe
} from "@root/registrocpe/shared/pipes/safeHtmlPipe";

@Component({
  selector: 'app-detalle-correo',
  standalone: true,
    imports: [
        CKEditorModule,
        ChipsModule,
        ReactiveFormsModule,
        CKEditorModule,
        ToastModule,
        FormsModule,
        NzInputDirective,
        SafeHtmlPipe
    ],
    providers: [MessageService],
  templateUrl: './detalle-correo.component.html',
  styleUrl: './detalle-correo.component.scss'
})
export class DetalleCorreoComponent {
    visible = false;


    para: string = ""


    asunto: string = ""

    editor: any=ClassicEditor.default;


    idEmail: any = "";


    configuration:any= {
        toolbar: {
            items: [
                'heading',
                '|',
                'bold',
                'italic',
                'underline',
                'strikethrough',
                'subscript',
                'superscript',
                'link',
                'bulletedList',
                'numberedList',
                'blockQuote',
                'insertTable',
                'mediaEmbed',
                'undo',
                'redo',
                'alignment',
                'fontBackgroundColor',
                'fontColor',
                'fontFamily',
                'fontSize',
                'highlight',
                'horizontalLine',
                'imageUpload',
                'indent',
                'outdent',
                'specialCharacters'
            ],
            shouldNotGroupWhenFull: true

        },
        image: {
            toolbar: [
                'imageTextAlternative',
                'imageStyle:inline',
                'imageStyle:block',
                'imageStyle:side'
            ]
        },
        table: {
            contentToolbar: [
                'tableColumn',
                'tableRow',
                'mergeTableCells'
            ]
        },
        language: 'en',

    };
    data: any;
    chipsvalue: any = [];
    listapara: any;
    body:string=""



    constructor(private builder: FormBuilder, private correoService: EnviarCorreoCommandService, private message: MessageService, private loading: LoadingService, public ref: DynamicDialogRef, public config: DynamicDialogConfig) {


        this.data = this.config.data;

        this.listapara=JSON.parse(this.data.para)
        this.chipsvalue = JSON.parse(this.data.copia)
        this.body=this.data.body
        this.asunto=this.data.asunto




    }

    ngOnInit(): void {




    }

    ngAfterViewInit(): void {


    }



}
