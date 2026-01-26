import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { LayoutRoutingModule } from './layout-routing.module';
import {
  LayoutComponent
} from "@root/main/layout/components/layout.component";
import {
  HTTP_INTERCEPTORS,
  HttpClientModule
} from "@angular/common/http";
import {
  AuthInterceptor
} from "@root/main/core/interceptors/auth.interceptor";
import {
  ModulesService
} from "@root/main/modules/dashboard/services/modules.service";



@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    LayoutRoutingModule,
    LayoutComponent,HttpClientModule
  ],
  providers:[{
    provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true,
  },ModulesService]
})
export class LayoutModule { }
