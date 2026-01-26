import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import {
  AdministracionUsuariosComponent
} from "@root/configuracion/modules/administracion-usuarios/pages/administracion-usuarios/administracion-usuarios.component";
import {
  AdministracionUsuariosRgComponent
} from "@root/configuracion/modules/administracion-usuarios/pages/administracion-usuarios-rg/administracion-usuarios-rg.component";

const routes: Routes = [
  {
    path:'',component:AdministracionUsuariosComponent
  },
  {
    //import('./pages/contabilizados/contabilizados.component').then(m => m.ContabilizadosComponent)
    path:'rg',loadComponent:() => import('./pages/administracion-usuarios-rg/administracion-usuarios-rg.component').then(m=>m.AdministracionUsuariosRgComponent)
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdministracionUsuariosRoutingModule { }
