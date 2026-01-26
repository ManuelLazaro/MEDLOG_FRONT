import { Component } from '@angular/core';

import {Router} from "@angular/router";
import {NgClass, NgForOf, ViewportScroller} from "@angular/common";
import {
  MenuItemComponent
} from "@root/main/shared/components/sidebar/components/menu-item/menu-item.component";
import {
  PropertiesMenuItem
} from "@root/main/shared/models/PropertiesMenuItem";
import {
  AuthModel
} from "@root/main/shared/models/AuthModel";
import {
  SideBarService
} from "@root/main/shared/services/sidebar/side-bar.service";
import {
  UtilService
} from "@root/main/core/services/util.service";


@Component({
  selector: 'dazzle-sidebar',
  standalone: true,
  imports: [
    NgClass,
    MenuItemComponent,
    NgForOf
  ],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss'
})
export class SidebarComponent {

  menuItem: PropertiesMenuItem[];



  user!:any;

  show:boolean=false;

  constructor(private readonly sidebarService: SideBarService,private router:Router,    private scroller: ViewportScroller,private readonly utilService: UtilService) {

    this.menuItem = this.sidebarService.getNavItem();
    this.user=this.utilService.currentUser.userInfo

  }

  ngOnInit(): void {

  }

  getShow(){
    return this.sidebarService.getSidebarStatus();
  }


  ngAfterViewInit(): void {
    this.sidebarService.setToggle(this.show);
  }

  goHome() {
    this.sidebarService.setStatusToggle(false);
    this.router.navigate(["/home"])
  }

  goScroll(item: PropertiesMenuItem) {
    if(item.children.length==0){
      this.go(item)
    }
  }

  private go(properties: any) {
    this.sidebarService.setStatusToggle(false);
    this.router.navigate(["/home"]).then(value => {
      return this.scroller.scrollToAnchor(properties.scrollTo);
    })

  }

}
