import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ContabilizarRoutingModule } from './contabilizar-routing.module';
import {
  ContabilizacionService
} from "@root/registrocpe/modules/contabilizar/service/contabilizacion.service";
import {
  EntrenamientoService
} from "@root/configuracion/modules/entrenamiento/service/entrenamiento.service";


@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    ContabilizarRoutingModule,
  ],
  providers:[ContabilizacionService,EntrenamientoService]
})
export class ContabilizarModule { }
