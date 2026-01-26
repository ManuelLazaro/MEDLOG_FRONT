import {
    AfterViewInit,
    Component,
    OnInit
} from '@angular/core';
import {
    NzInputDirective
} from "ng-zorro-antd/input";
import {
    FormControl,
    FormGroup,
    FormsModule,
    ReactiveFormsModule
} from "@angular/forms";
import {
    MensajesModel,
    ProveedorModel
} from "@root/configuracion/modules/proceso-adopcion/models/ProcesoAdopcionModels";
import {
    ProcesoAdopcionService
} from "@root/configuracion/modules/proceso-adopcion/services/proceso-adopcion.service";
import {
    JsonPipe,
    NgIf
} from "@angular/common";
import {
    LoadingService
} from "@root/main/shared/services/loading/loading.service";

@Component({
  selector: 'app-proceso-adopcion',
  standalone: true,
    imports: [
        NzInputDirective,
        ReactiveFormsModule,
        FormsModule,
        JsonPipe,
        NgIf
    ],
    providers:[ProcesoAdopcionService],
  templateUrl: './proceso-adopcion.component.html',
  styleUrl: './proceso-adopcion.component.scss'
})
export class ProcesoAdopcionComponent  implements OnInit,AfterViewInit{



    grupo:FormGroup=new FormGroup({
        mensajes:new FormControl([]),
        proveedores:new FormControl([]),
        sociedad: new FormControl([])
    })

    mensajes:MensajesModel[]=[];
    proveedores:ProveedorModel[]=[];

    constructor(private procesoAdopcionService:ProcesoAdopcionService,private loading:LoadingService) {

    }

    ngOnInit() {

    }
    ngAfterViewInit() {
        this.procesoAdopcionService.cargarMensajes().subscribe(value => {
            this.mensajes=value.data;
        })
        this.procesoAdopcionService.cargarRucs().subscribe(value => {
            this.proveedores=value.data;
        })
        this.procesoAdopcionService.cargarEmpresas().subscribe(value => {
            this.sociedades=value.data;
        })
    }
    activeTab: string = 'generarCorreo';
    sociedades:any[] = [];

    generarCorreo() {

        this.loading.show()

        let payload={
            rucs:this.grupo.getRawValue().proveedores,
            ids:this.grupo.getRawValue().mensajes
        }

        this.procesoAdopcionService.generarCorreo(payload).subscribe(value => {
            console.log(value);
            this.loading.hide()
        })



    }
    procesarSociedad() {
        this.loading.show()
        const sociedadSeleccionada = this.grupo.get('sociedad')?.value;
        console.log('Procesando sociedad:', sociedadSeleccionada);

        this.procesoAdopcionService.reprocesarRuc(sociedadSeleccionada).subscribe(value => {
            alert(value.message)
            console.log(value);
            this.loading.hide()
        },error => {
            this.loading.hide()
        },() => {
            this.loading.hide()
        })

    }
}
