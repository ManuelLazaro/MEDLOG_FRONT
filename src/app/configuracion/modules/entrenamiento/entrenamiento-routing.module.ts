import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import {
  EntrenarComponent
} from "@root/configuracion/modules/entrenamiento/pages/entrenar/entrenar.component";

const routes: Routes = [
  {
    path:"entrenamiento",component:EntrenarComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class EntrenamientoRoutingModule { }
