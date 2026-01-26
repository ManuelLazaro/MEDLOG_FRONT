import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {

    path : "", loadComponent: () => import('./pages/recepcion-document/recepcion-document.component').then(m => m.RecepcionDocumentComponent)
  },

  {
    path:"facturas-exterior",loadComponent:()=>import('./pages/recepcion-exteriores/recepcion-exteriores.component').then(m=>m.RecepcionExterioresComponent)
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BandejaDocumentosRoutingModule { }
