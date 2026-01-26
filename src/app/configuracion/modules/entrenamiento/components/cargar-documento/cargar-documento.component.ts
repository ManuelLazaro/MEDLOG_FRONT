import {
    Component,
    Input,
    OnInit
} from '@angular/core';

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
    EntrenamientoService
} from "@root/configuracion/modules/entrenamiento/service/entrenamiento.service";
import {
    LoadingService
} from "@root/main/shared/services/loading/loading.service";
import {
    NgClass
} from "@angular/common";

@Component({
    selector: 'app-cargar-documento',
    standalone: true,
    providers: [EntrenamientoService, LoadingService, MessageService],
    templateUrl: './cargar-documento.component.html',
    imports: [ReactiveFormsModule, NgClass],
    styleUrls: ['./cargar-documento.component.scss']
})
export class CargarDocumentoComponent implements OnInit {
    data: string[] = [];
    grupo: FormGroup;
    @Input() visible: boolean = false;

    constructor(private builder: FormBuilder, private service: EntrenamientoService, private loading: LoadingService, private message: MessageService) {


        this.grupo = this.builder.group({
            etiqueta: new FormControl(null, control => {
                control.setValidators(Validators.minLength(1));
                control.setValidators(Validators.required);
                return control;
            }),
            fileSource: new FormControl(''),
            url: new FormControl(null, Validators.required)
        });
    }

    ngOnInit(): void {
        this.service.cargarEtiquetas().subscribe(value1 => {
            if (value1.success) {
                this.data = value1.data
            } else {
                alert(value1.message)
            }

        })

    }

    verDatos() {


        this.loading.show();
        const url = this.grupo.controls['url'].value;
        const id = url.split('/').pop();
        try {
            this.service.generarJSON(id, this.grupo.controls['etiqueta'].value).subscribe(value => {

                alert(value.message)
                this.loading.hide();

            }, error => {
                this.loading.hide();
            }, () => {
                this.loading.hide();
            })
        } catch (e) {
            this.loading.hide();
        }

    }


}
