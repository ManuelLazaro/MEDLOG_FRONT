import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import {AddonCreatorComponent} from "@root/addon/components/addon-creator/addon-creator.component";
import {AddonAdminPanelComponent} from "@root/addon/components/addon-admin-panel/addon-admin-panel.component";

const routes: Routes = [
  {
    path:"",loadComponent:() => import('@root/addon/components/addon-visor-component/addon-visor-component.component').then((a) => a.AddonVisorComponentComponent)
  },
  {
    path:"admin",component:AddonAdminPanelComponent
  },
  {
    path:"create",component:AddonCreatorComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AddonRoutingModule { }
