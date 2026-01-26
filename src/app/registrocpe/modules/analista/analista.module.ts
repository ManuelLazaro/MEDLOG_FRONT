import {
  NgModule
} from '@angular/core';
import {
  CommonModule
} from '@angular/common';

import {
  AnalistaRoutingModule
} from './analista-routing.module';
import {
  AngularSlickgridModule
} from "angular-slickgrid";
import {
  HttpClientModule
} from "@angular/common/http";
import {
  StateAnalistaService
} from "@root/registrocpe/modules/analista/service/state-analista.service";


@NgModule({
  declarations: [],
  imports: [CommonModule, AnalistaRoutingModule, AngularSlickgridModule.forRoot(), HttpClientModule],
  providers:[StateAnalistaService]
})
export class AnalistaModule {
}
