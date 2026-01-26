import {
    Component,
    Input,
    OnInit
} from '@angular/core';

import {
    FormsModule
} from "@angular/forms";
import {
    NgIf
} from "@angular/common";
import {
    NzButtonComponent
} from "ng-zorro-antd/button";
import {
    NzDatePickerComponent
} from "ng-zorro-antd/date-picker";
import {
    NzInputDirective
} from "ng-zorro-antd/input";
import {
    NzModalComponent,
    NzModalService
} from "ng-zorro-antd/modal";
import {
    NzPopconfirmDirective
} from "ng-zorro-antd/popconfirm";
import {
    NzStepComponent,
    NzStepsComponent
} from "ng-zorro-antd/steps";
import {
    NzTableComponent,
    NzThMeasureDirective
} from "ng-zorro-antd/table";

import moment
    from "moment-timezone";
import {
    DOCUMENTOS_CONFIGURACION_TABLE
} from "@root/configuracion/modules/sistema/constants/TableDefault";
import {
    EscenariosQueryService
} from "@root/configuracion/modules/sistema/service/escenarios-query.service";
import {
    DefaultConfigurationComponent
} from "@root/configuracion/modules/sistema/shared/default-configuration/default-configuration.component";
import {
    DocumentosQueryService
} from "@root/configuracion/modules/sistema/service/documentos-query.service";
import {
    DocumentosCommandService
} from "@root/configuracion/modules/sistema/service/documentos-command.service";
import {
    NzMessageService
} from "ng-zorro-antd/message";


@Component({
    selector: 'app-documentos',
    standalone: true,
    imports: [DefaultConfigurationComponent, FormsModule, NgIf, NzButtonComponent, NzDatePickerComponent, NzInputDirective, NzModalComponent, NzPopconfirmDirective, NzStepComponent, NzStepsComponent, NzTableComponent, NzThMeasureDirective],
    providers: [DocumentosQueryService, NzModalService,DocumentosCommandService,NzMessageService],
    templateUrl: './documentos.component.html',
    styleUrl: './documentos.component.scss'
})
export class DocumentosComponent implements OnInit {
    current = 0;
    isVisible: boolean = false;

    @Input() propiedades: any = {
        icono: "fas fa-envelope",
        titulo: "Configuracion de Escenarios"
    };
    configuracion = DOCUMENTOS_CONFIGURACION_TABLE;
    data: any[] = [];
    index = 'First-content';

    constructor(private service: DocumentosQueryService,private serviceCommand:DocumentosCommandService, private message: NzMessageService) {
    }

    ngOnInit(): void {

        this.service.getDocumentos().subscribe(value => {
            this.data = value.data.filter(value1 => {
                return !value1.xml
            });
        })


    }

    crear() {
        const nuevoRegistro = {};
        this.data = [...this.data,nuevoRegistro];
    }

    borrar(item: any) {
        if(item.id==undefined){
            this.data = this.data.filter((value) => {
                return value != item
            });
            return;
        }
        this.serviceCommand.eliminar(item.id).subscribe((response) => {
            this.createMessage('success','Registro eliminado')
            this.data = this.data.filter((value) => {
                return value.id != item.id
            });
        })

    }

    trackByIndex(_: number, data: any): number {
        return data.id;
    }

    editar(data: any) {
        this.serviceCommand.guardarDocumentos(data).subscribe((response) => {

            this.createMessage('success','Registro guardado')

        },error => {
            this.createMessage('error',error?.error?.message)
        })
    }
    createMessage(type: string,text:string): void {
        this.message.create(type, `${text}`);
    }

    formatDate(field: any) {
        if (this.data[0].createdDate) {
            this.data[0].createdDate = moment(this.data[0].createdDate).format('YYYY-MM-DDTHH:mm:ss.SSSZ');
        }
    }

    handleCancel() {

        this.isVisible = false;
    }

    pre(): void {
        this.current -= 1;
        this.changeContent();
    }

    changeContent(): void {
        switch (this.current) {
            case 0: {
                this.index = 'First-content';
                break;
            }
            case 1: {
                this.index = 'Second-content';
                break;
            }
            case 2: {
                this.index = 'third-content';
                break;
            }
            default: {
                this.index = 'error';
            }
        }
    }

    next(): void {
        this.current += 1;
        this.changeContent();
    }

    done(): void {
        console.log('done');
    }
}
