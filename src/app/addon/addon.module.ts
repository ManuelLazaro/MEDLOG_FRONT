import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AddonRoutingModule } from './addon-routing.module';
import {AddonCreatorComponent} from "@root/addon/components/addon-creator/addon-creator.component";
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {AddonService} from "@root/addon/services/addon.service";
import {HTTP_INTERCEPTORS, HttpClientModule} from "@angular/common/http";
import {AuthInterceptor} from "@root/main/core/interceptors/auth.interceptor";
import {AddonAdminPanelComponent} from "@root/addon/components/addon-admin-panel/addon-admin-panel.component";
import {NzModalComponent, NzModalContentDirective, NzModalService} from "ng-zorro-antd/modal";


@NgModule({
  declarations: [AddonCreatorComponent,AddonAdminPanelComponent],
  imports: [
    CommonModule,
    AddonRoutingModule,
    ReactiveFormsModule, HttpClientModule, FormsModule, NzModalComponent, NzModalContentDirective
  ],
  providers:[ {
    provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true,
  },AddonService,NzModalService]
})
export class AddonModule { }
