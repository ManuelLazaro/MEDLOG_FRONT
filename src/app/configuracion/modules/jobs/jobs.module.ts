import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { JobsRoutingModule } from './jobs-routing.module';
import {
  ServicesService
} from "@root/configuracion/modules/jobs/services/services.service";


@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    JobsRoutingModule
  ],
  providers:[ServicesService]
})
export class JobsModule { }
