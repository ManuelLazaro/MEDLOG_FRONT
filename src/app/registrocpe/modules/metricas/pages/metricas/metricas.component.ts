import {
    AfterViewInit,
    Component
} from '@angular/core';
import {
    PropertiesTituloPagina
} from "@root/registrocpe/shared/components/titulo-pagina/titulo-pagina.component";

@Component({
    selector: 'app-metricas',
    templateUrl: './metricas.component.html',
    styleUrl: './metricas.component.scss',

})
export class MetricasComponent implements AfterViewInit {
    propiedades: PropertiesTituloPagina = {
        titulo: "Métricas",
        e: "",
        eactive: false,
        icono: "fa-chart-bar"
    }

    ngAfterViewInit() {
    }


}
