import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AdministracionUsuariosRoutingModule } from './administracion-usuarios-routing.module';
import {
  AdministracionUsuariosComponent
} from "@root/configuracion/modules/administracion-usuarios/pages/administracion-usuarios/administracion-usuarios.component";
import {
  LoadingService
} from "@root/main/shared/services/loading/loading.service";
import {
  UserService
} from "@root/configuracion/modules/administracion-usuarios/services/user.service";
import {
  DialogService
} from "primeng/dynamicdialog";
import {
  MessageService
} from "primeng/api";
import {
  TableModule
} from "primeng/table";
import {
  MenuModule
} from "primeng/menu";
import {RgUserService} from "@root/configuracion/modules/administracion-usuarios/services/rg-user.service";


@NgModule({
  declarations: [AdministracionUsuariosComponent],
  imports: [
    CommonModule,
    AdministracionUsuariosRoutingModule,
    TableModule,
    MenuModule
  ],
  providers:[LoadingService,UserService,DialogService,MessageService,RgUserService]
})
export class AdministracionUsuariosModule { }
