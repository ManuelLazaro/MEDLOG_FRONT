import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import {
  AnalistaSunatComponent
} from "@root/registrocpe/modules/analista-factoring/pages/analista-sunat/analista-sunat.component";

const routes: Routes = [{
  path:":tipo",component:AnalistaSunatComponent
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AnalistaFactoringRoutingModule { }
