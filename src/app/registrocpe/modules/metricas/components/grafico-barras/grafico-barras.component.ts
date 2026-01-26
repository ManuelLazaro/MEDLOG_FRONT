import {
    Component,
    Input,
    ViewEncapsulation
} from '@angular/core';
import {
    ProgressComponent,
    ProgressStackedComponent
} from "@coreui/angular";

@Component({
  selector: 'app-grafico-barras',
  standalone: true,
    imports: [
        ProgressComponent,
        ProgressStackedComponent
    ],
  templateUrl: './grafico-barras.component.html',
  styleUrl: './grafico-barras.component.scss',
    encapsulation: ViewEncapsulation.None
})
export class GraficoBarrasComponent {

    @Input()
    nodazzle:any;

    @Input()
    dazzle:any;

    @Input()
    total:any;

    @Input()
    opcion:any;



}
