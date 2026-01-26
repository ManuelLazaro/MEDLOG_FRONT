import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ConfigFactoringRoutingModule } from './config-factoring-routing.module';
import {
  ConfigFactoringService
} from "@root/registrocpe/modules/config-factoring/services/config-factoring.service";
import {
  MonacoEditorModule
} from "ngx-monaco-editor-v2";


@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    ConfigFactoringRoutingModule,
    MonacoEditorModule.forRoot()
  ],

})
export class ConfigFactoringModule { }
