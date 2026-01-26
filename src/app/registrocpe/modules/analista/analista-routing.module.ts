import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: "",loadComponent: () => import('./pages/analista/analista.component').then(m => m.AnalistaComponent)
  },
  {
    path: "ncnd",loadComponent: () => import('./pages/analistancnd/analistancnd.component').then(m => m.AnalistancndComponent)
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AnalistaRoutingModule { }
