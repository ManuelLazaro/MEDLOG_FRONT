import {
    Component,
    Input,
    OnInit
} from '@angular/core';
import {
    DefaultConfigurationComponent
} from "@root/configuracion/modules/sistema/shared/default-configuration/default-configuration.component";
import {
    NgIf,
    NgStyle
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
    NzPopconfirmDirective
} from "ng-zorro-antd/popconfirm";
import {
    NzTableComponent,
    NzTableVirtualScrollDirective,
    NzTdAddOnComponent,
    NzThMeasureDirective,
    NzThSelectionComponent
} from "ng-zorro-antd/table";
import {
    FormBuilder,
    FormGroup,
    FormsModule,
    ReactiveFormsModule,
    Validators
} from "@angular/forms";
import moment
    from "moment-timezone";
import {
    ESCENARIOS_CONFIGURACION_TABLE
} from "@root/configuracion/modules/sistema/constants/TableDefault";
import {
    EscenariosQueryService
} from "@root/configuracion/modules/sistema/service/escenarios-query.service";
import {
    NzStepComponent,
    NzStepsComponent
} from "ng-zorro-antd/steps";
import {
    NzModalComponent,
    NzModalService
} from "ng-zorro-antd/modal";
import {
    NzFormControlComponent,
    NzFormDirective,
    NzFormItemComponent,
    NzFormLabelComponent
} from "ng-zorro-antd/form";
import {
    NzColDirective,
    NzRowDirective
} from "ng-zorro-antd/grid";
import {
    NzCheckboxComponent
} from "ng-zorro-antd/checkbox";
import {
    DocumentosQueryService
} from "@root/configuracion/modules/sistema/service/documentos-query.service";
import {
    DocumentosModel
} from "@root/configuracion/modules/sistema/models/DocumentosModel";
import {
    NzSelectComponent
} from "ng-zorro-antd/select";


import { v4 as uuidv4 } from 'uuid';

interface Validation {
    document: string;
    type: string;
    operation?: string;
    expectedResult: any;
    id:string;
}

@Component({
    selector: 'app-escenario',
    standalone: true,
    imports: [DefaultConfigurationComponent, NgIf, NzButtonComponent, NzDatePickerComponent, NzInputDirective, NzPopconfirmDirective, NzTableComponent, NzTableVirtualScrollDirective, NzThMeasureDirective, ReactiveFormsModule, FormsModule, NzStepsComponent, NzStepComponent, NzModalComponent, NzFormItemComponent, NzFormDirective, NzFormLabelComponent, NzFormControlComponent, NzColDirective, NzRowDirective, NzCheckboxComponent, NzThSelectionComponent, NzTdAddOnComponent, NgStyle, NzSelectComponent],
    providers: [EscenariosQueryService, NzModalService, DocumentosQueryService],
    templateUrl: './escenario.component.html',
    styleUrl: './escenario.component.scss'
})
export class EscenarioComponent implements OnInit {
    escenarioForm!: FormGroup;
    current = 0;
    isVisible: boolean = false;

    documentos: DocumentosModel[] = [];
    documentosSelected: any[] = [];

    @Input() propiedades: any = {
        icono: "fas fa-envelope",
        titulo: "Configuracion de Escenarios"
    };
    configuracion = ESCENARIOS_CONFIGURACION_TABLE;
    data: any[] = [];
    index = 'First-content';

    constructor(private serviceScenario: EscenariosQueryService, private fb: FormBuilder, private documentService: DocumentosQueryService) {
        this.escenarioForm = this.fb.group({
            nombre: [null, [Validators.required]],
            numero_orden: [null, [Validators.required, Validators.min(1)]],
            prefijo: [null, [Validators.required]],
            descripcion: [null, [Validators.required]],
            activate: [true]
        });
    }
    validationOptions =[
        { label: 'OBLIGATORIO', value: 'OBLIGATORIO' },
        { label: 'CANTIDAD_MAYOR', value: 'CANTIDAD_MAYOR' },
        { label: 'CANTIDAD_MENOR', value: 'CANTIDAD_MENOR' },
        { label: 'CANTIDAD_IGUAL_A', value: 'CANTIDAD_IGUAL_A' },
        { label: 'OPERACION', value: 'OPERACION' },
    ]
    onValidationChange(validation: Validation): void {
        if (validation.type !== 'OPERACION') {
            validation.operation = ''; // Limpia el campo de operación si no es necesario
        }
    }
    onDocumentChange(validation: Validation): void {
        validation.type = ''; // Resetear la validación si se cambia el documento
        validation.operation = ''; // Limpiar la operación en caso de que se haya seleccionado un documento no XML
    }
    validations: Validation[] = [];
    addValidation(): void {
        this.validations=[{ document: '', type: '', expectedResult: '',id:uuidv4() },...this.validations];
        /*this.validations.push({ document: '', type: '', expectedResult: '' });*/
    }
    validationHasOperation(): boolean {
        return this.validations.some(value => {
            return value.type=='OPERACION'
        })
    }

    onDocumentCheckedChange(document: DocumentosModel): void {
        if (document.checked) {
            this.documentosSelected.push({

                ...document,
                value:document.name,
                label:document.name,
                isXml: document.xml
            });
        } else {
            this.documentosSelected = this.documentosSelected.filter(doc => doc.id !== document.id);
        }
        console.log('Documentos seleccionados:', this.documentosSelected);

        // Verifica que al menos un documento XML esté seleccionado
        if (!this.isValidSelection()) {
            alert('Debe seleccionar al menos un documento XML.');
        }
    }
    removeValidation(index: string): void {
        /*this.validations.splice(index, 1);*/
        this.validations=this.validations.filter((value, index1) => {
            return value.id != index
        })
    }

    isValidSelection(): boolean {
        return this.documentos.some(doc => doc.checked && doc.xml);
    }
    isDocumentXml(document: string): boolean {
        const documentOption = this.documentosSelected.find(option => option.value === document);
        return documentOption?.isXml ?? false;
    }

    ngOnInit(): void {

        this.serviceScenario.getEscenarios().subscribe(value => {
            this.data = value.data;
        })
        this.documentService.getDocumentos().subscribe(value => {
            this.documentos = value.data.filter(value1 => {
                return value1.name != 'OTROS'
            });
        });

    }

 /*   getValidationOptions(validation: Validation) {
        const documentOption = this.documentosSelected.find(option => option.value === validation.document);
        if (documentOption?.isXml) {
            return [...this.validationOptions.general, ...this.validationOptions.xml];
        } else {
            return this.validationOptions.general;
        }
    }*/

    crear() {
        this.isVisible = true;
    }

    borrar(item: any) {
        if (item.id == undefined) {
            this.data = this.data.filter((value) => {
                return value != item
            });
            return;
        }
    }

    trackByIndex(_: number, data: any): number {
        return data.id;
    }

    editar(data: any) {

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

    onSubmit() {


    }
}
