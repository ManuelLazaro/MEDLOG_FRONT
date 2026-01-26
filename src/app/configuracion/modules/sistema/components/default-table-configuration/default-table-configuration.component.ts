import {
    AfterViewInit,
    Component,
    Input,
    OnDestroy,
    OnInit,
    TemplateRef,
    ViewChild
} from '@angular/core';
import {
    TituloPaginaComponent
} from "@root/registrocpe/shared/components/titulo-pagina/titulo-pagina.component";
import {
    DefaultConfigurationComponent
} from "@root/configuracion/modules/sistema/shared/default-configuration/default-configuration.component";
import {
    FormsModule
} from "@angular/forms";
import {
    TableDefaultModel
} from "@root/configuracion/modules/sistema/models/TableConfigurationDefaultModel";
import {
    JsonPipe,
    NgForOf,
    NgIf,
    NgTemplateOutlet
} from "@angular/common";
import {
    NzTableComponent,
    NzTableVirtualScrollDirective,
    NzThMeasureDirective
} from "ng-zorro-antd/table";
import {
    NzButtonComponent
} from "ng-zorro-antd/button";
import {
    ConfigurationService
} from "@root/configuracion/modules/sistema/service/configuration.service";
import moment
    from "moment-timezone";
import {
    NzCheckboxComponent
} from "ng-zorro-antd/checkbox";
import {
    NzDatePickerComponent,
    NzDatePickerModule
} from "ng-zorro-antd/date-picker";
import {
    NzInputDirective
} from "ng-zorro-antd/input";
import {
    NzMessageService
} from "ng-zorro-antd/message";
import {
    NzPopconfirmDirective
} from "ng-zorro-antd/popconfirm";
import {
    Subject,
    takeUntil
} from "rxjs";
import {
    NzPageHeaderContentDirective
} from "ng-zorro-antd/page-header";

@Component({
    selector: 'app-default-table-configuration',
    standalone: true,
    imports: [TituloPaginaComponent, DefaultConfigurationComponent, FormsModule, NgIf, NzTableComponent, NzButtonComponent, NgForOf, JsonPipe, NzCheckboxComponent, NzDatePickerComponent, NzInputDirective, NzDatePickerModule, NzPopconfirmDirective, NzTableVirtualScrollDirective, NgTemplateOutlet, NzPageHeaderContentDirective, NzThMeasureDirective],
    templateUrl: './default-table-configuration.component.html',
    providers:[NzMessageService ],
    styleUrl: './default-table-configuration.component.scss'
})
export class DefaultTableConfigurationComponent implements OnInit,AfterViewInit, OnDestroy {

    @Input()
    buttons!:TemplateRef<any>;

    @Input()
    showHeader:boolean=true;


    @ViewChild('virtualTable', { static: false }) nzTableComponent?: NzTableComponent<any>;
    private destroy$ = new Subject<boolean>();
    @Input()
    propiedades: any = {
        icono: "fas fa-envelope",
        titulo: "Configuracion de Correos"
    };
    @Input() configuracion: TableDefaultModel[] = []
    @Input() resource: string = ''
    keys: any[] = []
    @Input() data: any[] = []
    trackByIndex(_: number, data: any): number {
        return data.id;
    }
    createMessage(type: string,text:string): void {
        this.message.create(type, `${text}`);
    }


    constructor(private service: ConfigurationService,
                private message: NzMessageService) {
    }

    ngOnDestroy(): void {
        this.destroy$.next(true);
        this.destroy$.complete();
    }
    ngAfterViewInit(): void {

    }

    ngOnInit(): void {
       this.configuracion=JSON.parse(JSON.stringify(this.configuracion));
    }

    guardar() {
        if (this.data.length > 0) {
            this.service.updateTableConfiguration(this.resource, this.data[0]).subscribe((response) => {
                this.createMessage('success','Registro guardado')
            },error => {
                this.createMessage('error',error?.error?.message)
            })
        }
    }

    borrar(item:any) {
        if(item.id==undefined){
            this.data = this.data.filter((value) => {
                return value != item
            });
            return;
        }
        this.service.deleteTableConfiguration(this.resource, item.id).subscribe((response) => {
            this.createMessage('success','Registro eliminado')
            this.data = this.data.filter((value) => {
                return value.id != item.id
            });
        })

    }

    editar(item: any) {
        this.service.updateTableConfiguration(this.resource, item).subscribe((response) => {
            this.createMessage('success','Registro guardado')
        },error => {
            this.createMessage('error',error?.error?.message)
        })
    }

    crear() {
        const nuevoRegistro = {};
        this.data = [...this.data,nuevoRegistro];
    }

    borrarSolo() {
        if(this.data.length==0){
            return;
        }
        this.service.deleteTableConfiguration(this.resource, this.data[0].id).subscribe((response) => {
            this.createMessage('success','Registro eliminado')
            this.data = this.data.filter((value) => {
                return value.id != this.data[0].id
            });
        })
    }

    formatDate(field: string) {
        if (this.data[0][field]) {
            this.data[0][field] = moment(this.data[0][field]).format('YYYY-MM-DDTHH:mm:ss.SSSZ');
        }
    }
}
