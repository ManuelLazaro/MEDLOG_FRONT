import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import {
  MetricasComponent
} from "@root/registrocpe/modules/metricas/pages/metricas/metricas.component";

const routes: Routes = [
  {
    path:"",component:MetricasComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MetricasRoutingModule { }
