import {
    Component
} from '@angular/core';
import {
    DynamicDialogConfig,
    DynamicDialogRef
} from "primeng/dynamicdialog";
import {
    SafePdfPipe
} from "@root/registrocpe/shared/pipes/safe-pdf.pipe";
import {
    FormBuilder,
    FormControl,
    FormGroup,
    ReactiveFormsModule,
    Validators
} from "@angular/forms";
import {
    MessageService
} from "primeng/api";
import {
    LoadingService
} from "@root/main/shared/services/loading/loading.service";
import {
    EnviarCorreoCommandService
} from "@root/registrocpe/shared/service/enviar-correo-command.service";
import {
    CKEditorModule
} from "ng2-ckeditor";
import {
    ChipsModule
} from "primeng/chips";



@Component({
    selector: 'app-enviar-correo',
    standalone: true,
    imports: [SafePdfPipe, CKEditorModule, ReactiveFormsModule, ChipsModule],
    templateUrl: './enviar-correo.component.html',
    providers:[MessageService,LoadingService,EnviarCorreoCommandService],
    styleUrl: './enviar-correo.component.scss'
})
export class EnviarCorreoComponent {

    idCorreo="";
    editor: any;
    data:string="";
    grupo:FormGroup;

    configuration: CKEDITOR.config={
        toolbar:  [
            { name: 'basicstyles', groups: [ 'basicstyles', 'cleanup' ], items: [ 'Bold', 'Italic', 'Underline', 'Strike', 'Subscript', 'Superscript', '-', 'RemoveFormat' ] },
            { name: 'paragraph', groups: [ 'list', 'indent', 'blocks', 'align', 'bidi' ], items: [ 'NumberedList', 'BulletedList', '-', 'Outdent', 'Indent', '-', 'Blockquote', 'CreateDiv', '-', 'JustifyLeft', 'JustifyCenter', 'JustifyRight', 'JustifyBlock', '-', 'BidiLtr', 'BidiRtl', 'Language' ] },
            { name: 'links', items: [ 'Link', 'Unlink', 'Anchor' ] },
            '/',
            { name: 'styles', items: [ 'Styles', 'Format', 'Font', 'FontSize' ] },
            { name: 'colors', items: [ 'TextColor', 'BGColor' ] },
            { name: 'tools', items: [ 'Maximize', 'ShowBlocks' ] },
            { name: 'others', items: [ '-' ] },
            { name: 'about', items: [ 'About' ] }
        ]
    };
    chipsvalue: any=[];

    constructor(
        private builder:FormBuilder,
        private correo:EnviarCorreoCommandService,
        public ref: DynamicDialogRef,
        public config: DynamicDialogConfig,
        private message: MessageService,
        private loading:LoadingService
    ){


        this.data=this.config.data.data;

        if(this.config.data.data.length>0){

            //this.config.data.data is an array string
            this.data=this.config.data.data.join(";");

        }



        this.idCorreo=this.config.data.idcorreo;


        this.grupo=this.builder.group({


            cuerpoCorreo: new FormControl("",Validators.required),
            destinatario:new FormControl(this.data,Validators.required),
            cuerpoOculto:new FormControl("",Validators.required),
            correos_copia:new FormControl("",Validators.required),


        })



    }

    ngOnInit(): void {
        this.ref.onClose.subscribe(value => {

        })
    }



    enviar() {
        this.loading.show();
        this.correo.enviarCorreoAnalista(this.grupo.getRawValue(),this.idCorreo).subscribe(value => {

            if(value?.code==1){

                this.message.add({severity:'success', summary:value?.mensaje,key:'main'});
                this.config.data.dataContext.enviado = 1
                this.loading.hide();
                this.ref.close(1);
            }else{

                this.message.add({severity:'error', summary:value?.mensaje,key:'main'});
                this.loading.hide();
                this.ref.close();
            }

            this.ref.close();
            this.loading.hide();





        })
    }



    ngAfterViewInit(): void {  }

    ngOnDestroy(): void {
        //Called once, before the instance is destroyed.
        //Add 'implements OnDestroy' to the class.

    }
}
