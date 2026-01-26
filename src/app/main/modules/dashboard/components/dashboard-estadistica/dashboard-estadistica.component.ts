import {
  AfterViewInit,
  Component,
  Input,
  OnDestroy,
  OnInit
} from '@angular/core';
import {
  Subject
} from "rxjs";
import {
  DatosDashboardModel,
  DatosUsuarioModel
} from "@root/main/modules/dashboard/models/DatosDashboardModel";
import {
  PropertiesDashboardItem
} from "@root/main/shared/models/PropertiesDashboardItem";
import {
  Router
} from "@angular/router";
import {
  SideBarService
} from "@root/main/shared/services/sidebar/side-bar.service";
import {
  ModulesService
} from "@root/main/modules/dashboard/services/modules.service";
import {
  takeUntil
} from "rxjs/operators";

@Component({
  selector: 'dazzle-dashboard-estadistica',
  templateUrl: './dashboard-estadistica.component.html',
  styleUrl: './dashboard-estadistica.component.scss'
})
export class DashboardEstadisticaComponent implements OnInit,AfterViewInit,OnDestroy  {

  private unsubscribe$ = new Subject<void>();

  datos: DatosDashboardModel | null=null;
    today: Date = new Date();
  @Input() properties: DatosUsuarioModel;

  constructor(private router: Router, private sidebar: SideBarService, private moduleService: ModulesService) {

    this.properties = {
     datos:[],
      titulo:""
    }

  }

  ngOnInit(): void {



  }
  ngAfterViewInit() {
    this.moduleService.cargarUsuarioxContabilizacion().pipe(takeUntil(this.unsubscribe$)).subscribe(value => {
        this.properties.datos = value.data;
        this.properties.titulo = "Contabilizaciones por Usuario el dia de hoy";
    });
  }

  go() {

  }
  ngOnDestroy(): void {
    this.unsubscribe$.next(); // Emitir el valor para cancelar todas las suscripciones activas
    this.unsubscribe$.complete(); // Completar el Subject
  }

}

