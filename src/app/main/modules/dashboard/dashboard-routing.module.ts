import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import {
  DashboardComponent
} from "@root/main/modules/dashboard/components/dashboard/dashboard.component";




const routes: Routes = [
  {
    path: '', component: DashboardComponent

  }

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DashboardRoutingModule { }
