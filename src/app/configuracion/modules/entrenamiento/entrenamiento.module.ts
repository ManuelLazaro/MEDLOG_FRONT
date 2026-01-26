import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { EntrenamientoRoutingModule } from './entrenamiento-routing.module';
import {
  EntrenarComponent
} from "@root/configuracion/modules/entrenamiento/pages/entrenar/entrenar.component";
import {
  ConfirmDialogModule
} from "primeng/confirmdialog";
import {
  DialogModule
} from "primeng/dialog";
import {
  CargarDocumentoComponent
} from "@root/configuracion/modules/entrenamiento/components/cargar-documento/cargar-documento.component";
import {
  EntrenamientoService
} from "@root/configuracion/modules/entrenamiento/service/entrenamiento.service";
import {
  ConfirmationService
} from "primeng/api";


@NgModule({
  declarations: [EntrenarComponent],
  imports: [
    CommonModule,
    EntrenamientoRoutingModule,
    ConfirmDialogModule,
    DialogModule,
    CargarDocumentoComponent
  ],
  providers:[EntrenamientoService,ConfirmationService]
})
export class EntrenamientoModule { }
