import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { DashboardRoutingModule } from './dashboard-routing.module';
import {
  DashboardItemComponent
} from "@root/main/modules/dashboard/components/dashboard-item/dashboard-item.component";
import {
  DashboardListComponent
} from "@root/main/modules/dashboard/components/dashboard-list/dashboard-list.component";
import {
  DashboardComponent
} from "@root/main/modules/dashboard/components/dashboard/dashboard.component";
import {
  ModulesService
} from "@root/main/modules/dashboard/services/modules.service";
import {
  HttpClientModule
} from "@angular/common/http";
import { DashboardEstadisticaComponent } from './components/dashboard-estadistica/dashboard-estadistica.component';
import { AddonSharedService } from "@root/shared/addon-shared.service";



@NgModule({
  declarations: [DashboardItemComponent, DashboardListComponent, DashboardComponent, DashboardEstadisticaComponent],
  exports: [

  ],
  imports: [
    CommonModule,
    DashboardRoutingModule


  ], providers: [AddonSharedService]
})
export class DashboardModule { }
