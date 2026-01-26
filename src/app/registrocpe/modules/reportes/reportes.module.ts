import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ReportesRoutingModule } from './reportes-routing.module';
import {
  ReportesQueryService
} from "@root/registrocpe/modules/reportes/service/reportes-query.service";
import {
  AngularSlickgridModule
} from "angular-slickgrid";


@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    ReportesRoutingModule,AngularSlickgridModule.forRoot()
  ],
  providers:[ReportesQueryService]
})
export class ReportesModule { }
