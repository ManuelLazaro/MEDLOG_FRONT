import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [

  {
    path:"manual",
    loadComponent:()=>import('./pages/carga-manual/carga-manual.component').then(m=>m.CargaManualComponent)
  }

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CargaManualRoutingModule { }
