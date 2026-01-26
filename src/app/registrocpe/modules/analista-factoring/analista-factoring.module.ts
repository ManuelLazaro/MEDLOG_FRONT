import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AnalistaFactoringRoutingModule } from './analista-factoring-routing.module';
import {
  AnalistaSunatComponent
} from "@root/registrocpe/modules/analista-factoring/pages/analista-sunat/analista-sunat.component";
import {
  ModalDisconformidadComponent
} from "@root/registrocpe/modules/analista-factoring/components/modal-disconformidad/modal-disconformidad.component";
import { AnalistaDetalleSunatComponent } from './components/analista-detalle-sunat/analista-detalle-sunat.component';
import { ModalEnvioArchivosComponent } from './components/modal-envio-archivos/modal-envio-archivos.component';
import {
  ConfirmDialogModule
} from "primeng/confirmdialog";
import {
  DialogModule
} from "primeng/dialog";
import {
  AngularSlickgridModule
} from "angular-slickgrid";
import {
  FormsModule
} from "@angular/forms";
import {
  TituloPaginaComponent
} from "@root/registrocpe/shared/components/titulo-pagina/titulo-pagina.component";
import {
  DialogService
} from "primeng/dynamicdialog";
import {
  AnalistaSunatService
} from "@root/registrocpe/modules/analista-factoring/services/analista-sunat.service";
import {
  ConfirmationService
} from "primeng/api";
import {
    DetalleEmailAnalistaSunatComponent
} from "@root/registrocpe/modules/analista-factoring/components/detalle-email-analista-sunat/detalle-email-analista-sunat.component";
import {
    FechaHoraFormatPipe
} from "@root/registrocpe/shared/pipes/fecha-hora-format.pipe";
import {
    ContenidoDetalleAnalistaComponent
} from "@root/registrocpe/modules/analista/components/detalle/contenido-detalle-analista/contenido-detalle-analista.component";


@NgModule({
  declarations: [AnalistaSunatComponent,ModalDisconformidadComponent, AnalistaDetalleSunatComponent, ModalEnvioArchivosComponent],
    imports: [
        CommonModule,
        AnalistaFactoringRoutingModule,
        ConfirmDialogModule,
        DialogModule,
        AngularSlickgridModule.forRoot(),
        FormsModule,
        TituloPaginaComponent,
        DetalleEmailAnalistaSunatComponent,
        FechaHoraFormatPipe,
        ContenidoDetalleAnalistaComponent
    ],
  providers:[DialogService,AnalistaSunatService,ConfirmationService ]
})
export class AnalistaFactoringModule { }
