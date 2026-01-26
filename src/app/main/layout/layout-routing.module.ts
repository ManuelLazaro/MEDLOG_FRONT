import {NgModule} from '@angular/core';
import {RouterModule, Routes} from '@angular/router';
import {LayoutComponent} from "@root/main/layout/components/layout.component";
import {authGuard} from "@root/main/core/guards/auth.guard";


const routes: Routes = [

  {
    path: '', component: LayoutComponent, children: [{
      path: '', loadChildren: () => import('@root/main/modules/dashboard/dashboard.module').then(m => m.DashboardModule)
    }, {
      path: 'bandeja',
      loadChildren: () => import('@root/registrocpe/modules/bandeja-documentos/bandeja-documentos.module').then(m => m.BandejaDocumentosModule)
    }, {
      path: 'analista',
      loadChildren: () => import('@root/registrocpe/modules/analista/analista.module').then(m => m.AnalistaModule)
    }, {
      path: 'factoring',
      loadChildren: () => import('@root/registrocpe/modules/analista-factoring/analista-factoring.module').then(m => m.AnalistaFactoringModule)
    }, {
      path: 'carga',
      loadChildren: () => import('@root/registrocpe/modules/carga-manual/carga-manual.module').then(m => m.CargaManualModule)
    }, {
      path: 'contabilizar',
      loadChildren: () => import('@root/registrocpe/modules/contabilizar/contabilizar.module').then(m => m.ContabilizarModule)
    }, {
      path: 'anulacion',
      loadChildren: () => import('@root/registrocpe/modules/anulacion/anulacion.module').then(m => m.AnulacionModule)
    }, {
      path: 'configuracion',
      loadChildren: () => import('@root/configuracion/modules/entrenamiento/entrenamiento.module').then(m => m.EntrenamientoModule)
    }, {
      path: 'administracion-usuarios',
      loadChildren: () => import('@root/configuracion/modules/administracion-usuarios/administracion-usuarios.module').then(m => m.AdministracionUsuariosModule)
    }, {
      path: 'sistema',
      loadChildren: () => import('@root/configuracion/modules/sistema/sistema.module').then(m => m.SistemaModule)
    }, {
      path: 'jobs', loadChildren: () => import('@root/configuracion/modules/jobs/jobs.module').then(m => m.JobsModule)
    }, {
      path: 'adopcion',
      loadChildren: () => import('@root/configuracion/modules/proceso-adopcion/proceso-adopcion.module').then(m => m.ProcesoAdopcionModule)
    }, {
      path: 'reportes',
      loadChildren: () => import('@root/registrocpe/modules/reportes/reportes.module').then(m => m.ReportesModule)
    }, {
      path: 'metricas',
      loadChildren: () => import('@root/registrocpe/modules/metricas/metricas.module').then(m => m.MetricasModule)
    }, {
      path: 'factoring-job',
      loadChildren: () => import('@root/registrocpe/modules/job-factoring/job-factoring.module').then(m => m.JobFactoringModule)
    }, {
      path: 'config-factoring',
      loadChildren: () => import('@root/registrocpe/modules/config-factoring/config-factoring.module').then(m => m.ConfigFactoringModule)
    }, {
      path: 'config-rg',
      loadChildren: () => import('@root/registrocpe/modules/configuracion-rg/configuracion-rg.module').then(m => m.ConfiguracionRgModule)
    }, {
      path: "addon", 
      loadChildren: () => import('@root/addon/addon.module').then((a) => a.AddonModule)
    },{
      path:"monitor-viajes",
      loadChildren: () => import('@root/registrocpe/modules/monitor-viajes/monitor-viajes.module').then(m => m.MonitorViajesModule)
    },{
      path:"rendicion-anticipos",
      loadChildren: () => import('@root/registrocpe/modules/contabilizar-antgastos/contabilizar-antgastos.module').then(m => m.ContabilizarAntgastosModule)
    },

    ], canActivate: [authGuard],

  }


];

@NgModule({
  imports: [RouterModule.forChild(routes)], exports: [RouterModule]
})
export class LayoutRoutingModule {
}
