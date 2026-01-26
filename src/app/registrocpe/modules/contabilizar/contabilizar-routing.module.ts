import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path:"factura",
    loadComponent:()=>import('./pages/contabilizar-facturas/contabilizar-facturas.component').then(m=>m.ContabilizarFacturasComponent)
  },
  {
    path:"fb06",
    loadComponent:()=>import('./pages/contabilizar-fb06/contabilizar-fb06.component').then(m=>m.ContabilizarFb06Component)
  },
  {
    path:"comprobanteant",
    loadComponent:()=>import('./pages/contabilizar-fb60-anticipo/contabilizar-fb60-anticipo.component').then(m=>m.ContabilizarFb60AnticipoComponent)
  },
  {
    path:"rg",
    loadComponent:()=>import('./pages/contabilizar-solanticipo/contabilizar-solanticipo.component').then(m=>m.ContabilizarSolanticipoComponent)
  },
  {
    path:"facturas-consignacion",
    loadComponent:()=>import('./pages/contabilizar-consignacion/contabilizar-consignacion.component').then(m=>m.ContabilizarConsignacionComponent)
  },
  {
    path:"servicios-publicos",
    loadComponent:()=>import('./pages/contabilizar-servicios-publicos/contabilizar-servicios-publicos.component').then(m=>m.ContabilizarServiciosPublicosComponent)
  },
  {
    path:"facturas-unacem",
    loadComponent:()=>import('./pages/contabilizar-facturas-unacem/contabilizar-facturas-unacem.component').then(m=>m.ContabilizarFacturasUnacemComponent)
  },
  {
    path:"rhe",
    loadComponent:()=>import('./pages/contabilizar-rhe/contabilizar-rhe.component').then(m=>m.ContabilizarRheComponent)
  },
 /* {
    path:"facturas-exterior",
    loadComponent:()=>import('./pages/vista-compras-exteriores/vista-compras-exteriores.component').then(m=>m.VistaComprasExterioresComponent)
  }*/
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ContabilizarRoutingModule { }
