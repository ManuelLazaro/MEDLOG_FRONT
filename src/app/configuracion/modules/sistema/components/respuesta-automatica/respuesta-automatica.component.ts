import {
    AfterViewInit,
    Component,
    Input,
    OnDestroy,
    OnInit
} from '@angular/core';
import {
    DefaultConfigurationComponent
} from "@root/configuracion/modules/sistema/shared/default-configuration/default-configuration.component";
import {
    JsonPipe,
    NgIf,
    NgStyle
} from "@angular/common";
import {
    NzButtonComponent
} from "ng-zorro-antd/button";
import {
    NzCheckboxComponent
} from "ng-zorro-antd/checkbox";
import {
    NzDatePickerComponent
} from "ng-zorro-antd/date-picker";
import {
    NzInputDirective
} from "ng-zorro-antd/input";
import {
    NzPopconfirmDirective
} from "ng-zorro-antd/popconfirm";
import {
    NzTableComponent,
    NzTableVirtualScrollDirective,
    NzThMeasureDirective
} from "ng-zorro-antd/table";
import {
    FormsModule,
    ReactiveFormsModule
} from "@angular/forms";
import {
    ConfigurationService
} from "@root/configuracion/modules/sistema/service/configuration.service";
import {
    NzMessageService
} from "ng-zorro-antd/message";
import moment
    from "moment-timezone";
import {
    Subject
} from "rxjs";
import {
    MESSAGE_CONFIGURACION_TABLE
} from "@root/configuracion/modules/sistema/constants/TableDefault";
import {
    NzIconDirective
} from "ng-zorro-antd/icon";
import {
    NzModalComponent,
    NzModalContentDirective,
    NzModalService
} from "ng-zorro-antd/modal";
import {
    EdicionCorreoAutomaticaComponent
} from "@root/configuracion/modules/sistema/components/edicion-correo-automatica/edicion-correo-automatica.component";
import {
    NzOptionComponent,
    NzSelectComponent
} from "ng-zorro-antd/select";

@Component({
    selector: 'app-respuesta-automatica',
    standalone: true,
    imports: [DefaultConfigurationComponent, NgIf, NzButtonComponent, NzCheckboxComponent, NzDatePickerComponent, NzInputDirective, NzPopconfirmDirective, NzTableComponent, NzTableVirtualScrollDirective, NzThMeasureDirective, ReactiveFormsModule, FormsModule, JsonPipe,
        NzIconDirective, NzModalComponent, NzModalContentDirective, EdicionCorreoAutomaticaComponent, NgStyle, NzOptionComponent, NzSelectComponent],
    templateUrl: './respuesta-automatica.component.html',
    providers:[NzModalService],
    styleUrl: './respuesta-automatica.component.scss'
})
export class RespuestaAutomaticaComponent implements OnInit, AfterViewInit, OnDestroy {
    configuracion = MESSAGE_CONFIGURACION_TABLE;
    @Input() resource: string = ''
    propiedades: any = {
        icono: "fas fa-envelope",
        titulo: "Configuracion de Respuesta de Automática",
    };
    currentDataModal:any;

    @Input()
    factoring:boolean=false;

    @Input() data: any[] = []
    private destroy$ = new Subject<boolean>();
    isVisible: boolean=false;

    showModal(item: any): void {
        this.isVisible = true;
        this.currentDataModal=item;
    }

    handleOk(): void {
        console.log('Button ok clicked!');
        this.isVisible = false;
    }
    editorOptions = {theme: 'vs', language: 'html', minimap: {
            enabled: false ,  automaticLayout: true,
        },};


    handleCancel(): void {
        console.log('Button cancel clicked!');
        this.isVisible = false;
    }


    constructor(private service: ConfigurationService, private message: NzMessageService) {
    }

    createMessage(type: string, text: string): void {
        this.message.create(type, `${text}`);

    }

    ngOnDestroy(): void {
        this.destroy$.next(true);
        this.destroy$.complete();
    }

    ngAfterViewInit(): void {
        if(this.factoring){
            this.data=[...this.data.filter(a=>String(a.codeMessage).includes('FS'))]
            console.log(this.data)
        }
    }

    ngOnInit(): void {

    }


    borrar(item: any) {
        if (item.id == undefined) {
            this.data = this.data.filter((value) => {
                return value != item
            });
            return;
        }
        this.service.deleteTableConfiguration(this.resource, item.id).subscribe((response) => {
            this.createMessage('success', 'Registro eliminado')
            this.data = this.data.filter((value) => {
                return value.id != item.id
            });
        },error => {
            console.log(error)
            this.createMessage('error',error?.error?.message)
        })

    }

    editar(item: any) {


        let copyItem = Object.assign({}, item);
        delete copyItem.edicion;


        this.service.updateTableConfiguration(this.resource, copyItem).subscribe((response) => {
            this.createMessage('success', 'Registro guardado')
            item.edicion = false;
        },error => {
            console.log(error)
            this.createMessage('error',error?.error?.message)
        })
    }

    crear() {
        const nuevoRegistro = {edicion: true};
        this.data = [...this.data, nuevoRegistro];
    }


    formatDate(field: string) {
        if (this.data[0][field]) {
            this.data[0][field] = moment(this.data[0][field]).format('YYYY-MM-DDTHH:mm:ss.SSSZ');
        }
    }
}
