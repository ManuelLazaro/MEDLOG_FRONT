import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',loadComponent:()=>import('./pages/anulacion-reporte/anulacion-reporte.component').then(m=>m.AnulacionReporteComponent)
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AnulacionRoutingModule { }
