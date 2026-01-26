import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AnulacionRoutingModule } from './anulacion-routing.module';
import {
  ContabilizacionService
} from "@root/registrocpe/modules/contabilizar/service/contabilizacion.service";


@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    AnulacionRoutingModule
  ],
  providers:[ContabilizacionService]
})
export class AnulacionModule { }
