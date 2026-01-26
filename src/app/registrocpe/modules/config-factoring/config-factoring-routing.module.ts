import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path:"",loadComponent:()=>import('./pages/configuracion/configuracion.component').then(m=>m.ConfiguracionComponent)
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ConfigFactoringRoutingModule { }
