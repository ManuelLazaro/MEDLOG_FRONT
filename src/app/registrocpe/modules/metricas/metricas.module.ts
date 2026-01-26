import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MetricasRoutingModule } from './metricas-routing.module';
import { MetricasComponent } from './pages/metricas/metricas.component';
import {
  TituloPaginaComponent
} from "@root/registrocpe/shared/components/titulo-pagina/titulo-pagina.component";
import {
  ReactiveFormsModule
} from "@angular/forms";
import {
  MetricasService
} from "@root/registrocpe/modules/metricas/service/metricas.service";
import {
  LoadingService
} from "@root/main/shared/services/loading/loading.service";
import {
  BaseChartDirective
} from "ng2-charts";
import {
  NgxChartsModule
} from "@swimlane/ngx-charts";
import {
  ProgressBarModule
} from "primeng/progressbar";
import {
  ProgressComponent,
  ProgressStackedComponent
} from "@coreui/angular";
import {
  GraficoBarrasComponent
} from "@root/registrocpe/modules/metricas/components/grafico-barras/grafico-barras.component";
import { GraficoGaugeComponent } from './components/grafico-gauge/grafico-gauge.component';
import { FacturasContabilizacionesComponent } from './components/facturas-contabilizaciones/facturas-contabilizaciones.component';
import { UsuariosContabilizacionesComponent } from './components/usuarios-contabilizaciones/usuarios-contabilizaciones.component';
import { PromediosComponent } from './components/promedios/promedios.component';



@NgModule({
  declarations: [
    MetricasComponent,
    GraficoGaugeComponent,
    FacturasContabilizacionesComponent,
    UsuariosContabilizacionesComponent,
    PromediosComponent
  ],
  imports: [
    CommonModule,
    MetricasRoutingModule,
    TituloPaginaComponent,
    ReactiveFormsModule, BaseChartDirective, NgxChartsModule, ProgressBarModule, GraficoBarrasComponent, ProgressComponent,
  ],
  providers:[MetricasService,LoadingService]
})
export class MetricasModule { }
