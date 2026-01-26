import { NgModule } from '@angular/core';
import {
  CommonModule,
  NgClass,
  NgIf
} from '@angular/common';

import { SistemaRoutingModule } from './sistema-routing.module';
import {
  SistemaComponent
} from "@root/configuracion/modules/sistema/pages/sistema/sistema.component";
import {
  NzTreeComponent
} from "ng-zorro-antd/tree";
import {
  RouterOutlet
} from "@angular/router";
import {
  NzIconDirective,
  NzIconModule
} from "ng-zorro-antd/icon";
import {
  DefaultTableConfigurationComponent
} from "@root/configuracion/modules/sistema/components/default-table-configuration/default-table-configuration.component";
import {
  ConfigurationService
} from "@root/configuracion/modules/sistema/service/configuration.service";
import {
    PadronesComponent
} from "@root/configuracion/modules/sistema/components/padrones/padrones.component";
import {
    EscenarioComponent
} from "@root/configuracion/modules/sistema/components/escenario/escenario.component";
import {
    RespuestaAutomaticaComponent
} from "@root/configuracion/modules/sistema/components/respuesta-automatica/respuesta-automatica.component";
import {
    DocumentosComponent
} from "@root/configuracion/modules/sistema/components/documentos/documentos.component";
import {
    MensajeRespuestaComponent
} from "@root/configuracion/modules/sistema/components/mensaje-respuesta/mensaje-respuesta.component";
import {
    MonacoEditorModule
} from "ngx-monaco-editor-v2";
import {
    MensajesSociedadComponent
} from "@root/configuracion/modules/sistema/components/mensajes-sociedad/mensajes-sociedad.component";


@NgModule({
  declarations: [SistemaComponent],
    imports: [
        CommonModule,
        SistemaRoutingModule,
        NzTreeComponent, NgClass, RouterOutlet, NgIf, NzIconDirective, NzIconModule, DefaultTableConfigurationComponent, PadronesComponent, EscenarioComponent, RespuestaAutomaticaComponent, DocumentosComponent, MensajeRespuestaComponent,
        MonacoEditorModule.forRoot(), MensajesSociedadComponent
    ],
  providers:[ConfigurationService]
})
export class SistemaModule { }
