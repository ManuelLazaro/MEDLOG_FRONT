import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path:"",
    loadComponent:()=>import('../contabilizar-antgastos/pages/contabilizar-antgastos/contabilizar-antgastos.component').then(m=>m.ContabilizarAntgastosComponent)
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],         
  exports: [RouterModule]
})
export class ContabilizarAntgastosRoutingModule { }