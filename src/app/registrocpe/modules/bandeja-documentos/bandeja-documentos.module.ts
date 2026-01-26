import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { BandejaDocumentosRoutingModule } from './bandeja-documentos-routing.module';
import {
  HttpClientModule
} from "@angular/common/http";


@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    BandejaDocumentosRoutingModule,
    HttpClientModule
  ],
  providers:[]
})
export class BandejaDocumentosModule { }
