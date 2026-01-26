import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CargaManualRoutingModule } from './carga-manual-routing.module';
import {CargaManualService} from "@root/registrocpe/modules/carga-manual/services/carga-manual.service";


@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    CargaManualRoutingModule
  ],
  providers:[CargaManualService]
})
export class CargaManualModule { }
