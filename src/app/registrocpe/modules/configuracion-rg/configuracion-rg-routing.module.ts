import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import {
  ConfiguracionRgComponent
} from "@root/registrocpe/modules/configuracion-rg/pages/configuracion-rg/configuracion-rg.component";

const routes: Routes = [
  /*{
    path:"",loadComponent:()=> import('./pages/configuracion-rg/configuracion-rg.component').then(m=>m.ConfiguracionRgComponent)
  },*/
  {
    path:"",loadComponent:()=> import('./pages/configuracion-spenx/configuracion-spenx.component').then(m=>m.ConfiguracionSpenxComponent)
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ConfiguracionRgRoutingModule { }
