import {
  Routes
} from '@angular/router';
import {
  loginGuard
} from "@root/main/core/guards/login.guard";

export const routes: Routes = [

  {

    path: '',
    loadComponent: () => import('@root/main/modules/auth/components/auth/auth.component').then((a) => a.AuthComponent),
    canActivate: [loginGuard],

  }, {
    path: "home",
    loadChildren: () => import('@root/main/layout/layout.module').then((a) => a.LayoutModule)
  },
  {
    path:"addon",loadChildren: () => import('@root/addon/addon.module').then((a) => a.AddonModule)
  }, {
    path: '',
    redirectTo: '/home',
    pathMatch: 'full'
  },
  {
    path: '**', redirectTo: '/home'
  },

];
