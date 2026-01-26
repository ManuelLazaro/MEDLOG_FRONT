import {
    Component
} from '@angular/core';
import {
    ServicesService
} from "@root/configuracion/modules/jobs/services/services.service";
import {
    UtilService
} from "@root/main/core/services/util.service";
import {
    ChangeStatusServicioModel,
    ServicioModel
} from "@root/configuracion/modules/jobs/models/ServicioModel";
import {
    FormsModule
} from "@angular/forms";
import {
    NzInputDirective
} from "ng-zorro-antd/input";
import {
    LoadingService
} from "@root/main/shared/services/loading/loading.service";

@Component({
    selector: 'app-job',
    standalone: true,
    imports: [FormsModule, NzInputDirective],
    providers: [ServicesService],
    templateUrl: './job.component.html',
    styleUrl: './job.component.scss'
})
export class JobComponent {
    data: ServicioModel[] = [];


    constructor(private service: ServicesService, private util: UtilService,private loadingService:LoadingService) {
    }

    ngOnInit(): void {

        this.service.getServicios().subscribe(value => {
            this.data = value.data;
        })


    }

    changeStatus(servicio: ServicioModel) {

        let payload: ChangeStatusServicioModel = {
            id: servicio.id,
            cron: servicio.cronExpression,
            active: servicio.active
        }
        console.log(payload)

        this.service.cambiarDatos(payload).subscribe(value => {
            console.log('Change status:', value);
            alert(value.message)
        })


        /*    this.service.changeStatus(payload).subscribe(value => {
              console.log('Change status:', value);
            });*/
    }
    ejecutarManual(servicio:ServicioModel){

        this.loadingService.show()
        this.service.ejecutarManual(servicio.id).subscribe(value => {
            this.loadingService.hide()
            console.log('Ejecutar Manual:', value);
            alert(value.message)
        })


    }

    ngOnDestroy() {

    }

}
