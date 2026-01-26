import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import {
  JobFactoringComponent
} from "@root/registrocpe/modules/job-factoring/pages/job-factoring/job-factoring.component";

const routes: Routes = [
  {
    path:"", component:JobFactoringComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class JobFactoringRoutingModule { }
