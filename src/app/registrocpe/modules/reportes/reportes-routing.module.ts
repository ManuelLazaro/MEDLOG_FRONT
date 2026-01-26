import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import {
  ContabilizadosComponent
} from "@root/registrocpe/modules/reportes/pages/contabilizados/contabilizados.component";
//loadComponent:()=>import('./pages/contabilizar-rhe/contabilizar-rhe.component').then(m=>m.ContabilizarRheComponent)
const routes: Routes = [
  {
    path:"contabilizados",loadComponent:() => import('./pages/contabilizados/contabilizados.component').then(m => m.ContabilizadosComponent)
  },
  {
    path:"01",loadComponent:() => import('./pages/reporte-general/reporte-general.component').then(m => m.ReporteGeneralComponent)
  },
  {
    path:"tipocambionocontable",loadComponent:() => import('./pages/tipo-cambio/tipo-cambio.component').then(m => m.TipoCambioComponent)
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ReportesRoutingModule { }
