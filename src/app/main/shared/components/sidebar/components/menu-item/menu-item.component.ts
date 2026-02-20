import { Component, Input } from '@angular/core';

import { NgIf, ViewportScroller } from "@angular/common";
import { Router } from "@angular/router";
import {
  MenuItemTreeComponent
} from "@root/main/shared/components/sidebar/components/menu-item-tree/menu-item-tree.component";
import {
  PropertiesMenuItem
} from "@root/main/shared/models/PropertiesMenuItem";
import {
  SideBarService
} from "@root/main/shared/services/sidebar/side-bar.service";


@Component({
  selector: 'dazzle-menu-item',
  standalone: true,
  imports: [
    MenuItemTreeComponent,
    NgIf
  ],
  templateUrl: './menu-item.component.html',
  styleUrl: './menu-item.component.scss'
})
export class MenuItemComponent {


  @Input()
  properties: PropertiesMenuItem = {
    icon: "fas fa-exclamation-circle",
    active: false,
    title: "not found",
    scrollTo: '',
    children: [],
    expanded: false,
    route: ""
  };

  constructor(
    private scroller: ViewportScroller,
    private router: Router, private sidebar: SideBarService) { }

  ngOnInit(): void {
  }

  scroll(path: any) {




    path.expanded = !path.expanded;




  }

  go(path: PropertiesMenuItem) {

    if (path.scrollTo == 'configuracion') {
      this.scroller.scrollToAnchor(path.scrollTo);

    } else {
      if (path.route.length > 0) {

        this.sidebar.setStatusToggle(false);
        this.router.navigate([path.route]);

      } else {
        this.sidebar.setStatusToggle(false);
        this.router.navigate(["/home"]);
        return this.scroller.scrollToAnchor(path.scrollTo);
      }
    }




  }
}
