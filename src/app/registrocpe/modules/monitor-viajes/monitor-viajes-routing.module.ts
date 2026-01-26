import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path:"",
    loadComponent:()=>import('./pages/monitor-viajes/monitor-viajes.component').then(m=>m.MonitorViajesComponent)
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],         
  exports: [RouterModule]
})
export class MonitorViajesRoutingModule { }
