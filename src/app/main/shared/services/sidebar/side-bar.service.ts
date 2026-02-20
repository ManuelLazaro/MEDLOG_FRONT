import { Injectable } from '@angular/core';
import {
  PropertiesMenuItem
} from "@root/main/shared/models/PropertiesMenuItem";



@Injectable({
  providedIn: 'root'
})
export class SideBarService {


  private _toggle: boolean = false;


  public setToggle(value: boolean) {
    this._toggle = value;
  }


  getNavItem(): PropertiesMenuItem[] {

    return [{

      title: "Registro CPE", active: true, icon: "fas fa-file-invoice",
      route: "", scrollTo: 'Registro de Comprobantes de Pago', expanded: false, children: [



      ]



    }, {
      title: "Factoring SUNAT", active: true, icon: "fas fa-cogs", scrollTo: 'Factoring SUNAT', route: "", expanded: true, children: []

    }

      , {
      title: "Métricas", active: true, icon: "fas fa-cogs", scrollTo: 'Metricas', route: "", expanded: true, children: []

    },
    {
      title: "Configuración", active: true, icon: "fas fa-cogs", scrollTo: 'Configuración', route: "", expanded: true, children: []

    }


    ]

  }


  toggleSidebar(): void {

    this._toggle = !this._toggle;
  }

  setStatusToggle(newstatus: boolean) {

    this._toggle = newstatus;
  }

  getSidebarStatus() {
    return this._toggle;
  }

}
