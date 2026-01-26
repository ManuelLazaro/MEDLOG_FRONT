import {
    Component,
    Input,
    OnInit,
    ViewChild
} from '@angular/core';
import {
    DialogService
} from "primeng/dynamicdialog";
import {
    CdkFixedSizeVirtualScroll,
    CdkVirtualScrollViewport
} from "@angular/cdk/scrolling";
import {
    LoadingService
} from "@root/main/shared/services/loading/loading.service";
import {
    JsonPipe,
    NgForOf,
    NgIf,
    NgStyle
} from "@angular/common";
import {
    DetalleSapDocumentosSunatComponent
} from "@root/registrocpe/modules/analista-factoring/components/detalle-sap-documentos-sunat/detalle-sap-documentos-sunat.component";
import {
    DetalleAnalistaFactoringModel
} from "@root/registrocpe/modules/analista-factoring/models/DetalleAnalistaFactoringModel";

@Component({
    selector: 'app-detalle-email-analista-sunat',
    templateUrl: './detalle-email-analista-sunat.component.html',
    standalone: true,
    imports: [
        NgStyle,
        CdkVirtualScrollViewport,
        NgForOf,
        NgIf,
        DetalleSapDocumentosSunatComponent,
        CdkFixedSizeVirtualScroll,
        JsonPipe
    ],
    styleUrls: ['./detalle-email-analista-sunat.component.scss']
})
export class DetalleEmailAnalistaSunatComponent implements OnInit {


    referenciaPedido: boolean = false;
    @ViewChild(CdkVirtualScrollViewport) viewport!: CdkVirtualScrollViewport;




    @Input() allRow: any;

    @Input() todoData: DetalleAnalistaFactoringModel[]=[];

    deleteDuplicateMessages(){

        return this.validateMessage().filter((item, index, self) => {
            const key = `${item.tipo_estado}-${item.code_message}-${item.message}`;
            return self.findIndex(obj => `${obj.tipo_estado}-${obj.code_message}-${obj.message}` === key) === index;
        });

    }

    validateMessage(){
        return this.todoData.filter(b=>b.tipo_estado=='ERROR').filter(b=>{
            return this.todoData.filter(c=>c.tipo_estado=='OK' && c.tipo_validacion==b.tipo_validacion).length ==0;
        })
    }


    id: any;

    dataclean = [{
        "documento": "",
        "tipo_documento": "",
        "importe": "",
        "moneda": "",
        "pedido": "",
        "idcp": 0,
        "selected": false,
        "hidenPedido": "",
        "solicitante": "",
        "cantidad": ""
    }]

    constructor(private dialog: DialogService, private loading: LoadingService,) {
        console.log(this.todoData)
    }

    public inverseOfTranslation(): string {
        if (!this.viewport) {
            return '-8px';
        }
        let offset = this.viewport.getOffsetToRenderedContentStart();


        if (offset == 0) {
            offset = 1;
        }

        return `-${offset}px`;
    }

    ngOnInit(): void {

        console.log(this.todoData);

        this.initValue();


    }


    initValue() {


    }
    validacionExistenciaProveedor(){
    return this.todoData.filter(b=>b.tipo_validacion=='FS04').filter(b=>b.tipo_estado=="OK").length==0;
    }
    mensajeExiste(){
        let mensaje = this.todoData.filter(b=>b.tipo_validacion=='FS04');
        return mensaje.filter(b=>b.tipo_estado=="OK").length==0 ? mensaje[0].message : "" ;
    }

    validacionBloqueadoProveedor(){
        return this.todoData.filter(b=>b.tipo_validacion=='FS05').filter(b=>b.tipo_estado=="OK").length==0;
    }

    validacionProveedor(){
        return this.todoData.length>0  ? [this.todoData[0]] : [];
    }
    mensajeBloqueado(){
        let mensaje = this.todoData.filter(b=>b.tipo_validacion=='ST05');
        return mensaje.filter(b=>b.tipo_estado=="OK").length==0 ? mensaje[0].message : "" ;
    }

    contienError(){
        return this.todoData.filter(b=>b.tipo_estado=="ERROR").length>0 && this.validateMessage().length>0;
    }

}
