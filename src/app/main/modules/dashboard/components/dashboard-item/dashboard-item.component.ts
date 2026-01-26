import {
    AfterViewInit,
    Component,
    Input,
    OnDestroy,
    OnInit
} from '@angular/core';
import {
    Router
} from "@angular/router";
import {
    SideBarService
} from "@root/main/shared/services/sidebar/side-bar.service";
import {
    PropertiesDashboardItem
} from "@root/main/shared/models/PropertiesDashboardItem";
import {
    ModulesService
} from "@root/main/modules/dashboard/services/modules.service";
import {
    DatosDashboardModel
} from "@root/main/modules/dashboard/models/DatosDashboardModel";
import {
    Observable,
    Subject
} from "rxjs";
import {
    takeUntil
} from "rxjs/operators";
import {AddonSharedService} from "@root/shared/addon-shared.service";


@Component({
    selector: 'dazzle-dashboard-item',
    templateUrl: './dashboard-item.component.html',
    styleUrls: ['./dashboard-item.component.scss']
})
export class DashboardItemComponent implements OnInit,AfterViewInit,OnDestroy  {



    datos: DatosDashboardModel | null=null;

    @Input() properties: PropertiesDashboardItem;

    constructor(private router: Router, private sidebar: SideBarService, private moduleService: ModulesService,private addonSharedService:AddonSharedService) {

        this.properties = {
            id: 0,
            e: 'false',
            icon: "fas fa-exclamation-circle",
            topTitle: "not found",
            topSubTitle: "not found",
            bottomText: "not found",
            colorIcon: "red",
            path: "",
          sub_sistema:false,
          oculto:false,
          addon:"",
          component:""
        }

    }

    ngOnInit(): void {



    }
    ngAfterViewInit() {

    }

    go() {
      console.log(this.properties)



        this.sidebar.setStatusToggle(false);
        console.log(this.properties.path);

        if(!this.properties.sub_sistema){
          this.router.navigate([this.properties.path]).then(value => {
            window.scrollTo(0, 0);
          }).catch(err => {
            console.log(err);
          })
        }else{

          this.addonSharedService.setAddon(this.properties.addon == undefined ? "" : this.properties.addon,this.properties.component == undefined ? "" : this.properties.component);
          this.router.navigate([this.properties.path]).then(value => {
            window.scrollTo(0, 0);
          }).catch(err => {
            console.log(err);
          })




          /*window.open(this.properties.path, '_blank');*/
        }



    }
    ngOnDestroy(): void {

    }

}
