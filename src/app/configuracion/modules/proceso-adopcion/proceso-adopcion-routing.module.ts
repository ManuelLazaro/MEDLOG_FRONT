import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path:"",loadComponent:()=>import('./pages/proceso-adopcion/proceso-adopcion.component').then(m=>m.ProcesoAdopcionComponent)
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ProcesoAdopcionRoutingModule { }
