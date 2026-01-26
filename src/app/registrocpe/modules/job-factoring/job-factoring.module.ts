import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { JobFactoringRoutingModule } from './job-factoring-routing.module';
import { JobFactoringComponent } from './pages/job-factoring/job-factoring.component';
import {
  NzInputDirective
} from "ng-zorro-antd/input";
import {
  PaginatorModule
} from "primeng/paginator";
import {
  JobFactoringService
} from "@root/registrocpe/modules/job-factoring/services/job-factoring.service";


@NgModule({
  declarations: [
    JobFactoringComponent
  ],
  imports: [
    CommonModule,
    JobFactoringRoutingModule,
    NzInputDirective,
    PaginatorModule
  ],
  providers:[JobFactoringService]
})
export class JobFactoringModule { }
