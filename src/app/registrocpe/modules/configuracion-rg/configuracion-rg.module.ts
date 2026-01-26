import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ConfiguracionRgRoutingModule } from './configuracion-rg-routing.module';
import { ConfiguracionRgComponent } from "@root/registrocpe/modules/configuracion-rg/pages/configuracion-rg/configuracion-rg.component";


// PrimeNG Components
import { ChipsModule } from "primeng/chips";
import { NzInputDirective } from "ng-zorro-antd/input";
import { NzOptionComponent, NzSelectComponent } from "ng-zorro-antd/select";
import { NzPopconfirmDirective } from "ng-zorro-antd/popconfirm";
import { NzSpinComponent } from "ng-zorro-antd/spin";

// Editor Components
import { EditorComponent } from "ngx-monaco-editor-v2";
import { DefaultTableConfigurationComponent } from "@root/configuracion/modules/sistema/components/default-table-configuration/default-table-configuration.component";
import { RespuestaAutomaticaComponent } from "@root/configuracion/modules/sistema/components/respuesta-automatica/respuesta-automatica.component";

// Pipes
import { SafeHtmlPipe } from "@root/registrocpe/shared/pipes/safeHtmlPipe";

// Services
import { RgServiceService } from "@root/registrocpe/modules/configuracion-rg/services/rg-service.service";
import {DynamicCrudApiService} from "@root/registrocpe/modules/configuracion-rg/services/dynamic-crud-api.service";

@NgModule({
  declarations: [
    // Los componentes standalone no se declaran aquí
  ],
  imports: [
    CommonModule,
    ConfiguracionRgRoutingModule,
    FormsModule,

    // Componentes standalone
    ConfiguracionRgComponent,

    // PrimeNG
    ChipsModule,

    // NgZorro
    NzInputDirective,
    NzSelectComponent,
    NzOptionComponent,
    NzPopconfirmDirective,
    NzSpinComponent,

    // Editor
    EditorComponent,

    // Otros componentes
    DefaultTableConfigurationComponent,
    RespuestaAutomaticaComponent,

    // Pipes
    SafeHtmlPipe
  ],
  providers: [
    RgServiceService,DynamicCrudApiService
  ]
})
export class ConfiguracionRgModule { }
