import { Component, Input } from '@angular/core';
import { NgClass, NgForOf, NgIf, ViewportScroller } from "@angular/common";

import { Router } from "@angular/router";
import {
  PropertiesMenuItem
} from "@root/main/shared/models/PropertiesMenuItem";
import {
  SideBarService
} from "@root/main/shared/services/sidebar/side-bar.service";


@Component({
  selector: 'dazzle-menu-item-tree',
  standalone: true,
  imports: [
    NgClass,
    NgIf,
    NgForOf
  ],
  templateUrl: './menu-item-tree.component.html',
  styleUrl: './menu-item-tree.component.scss'
})
export class MenuItemTreeComponent {
  @Input() newClass = "";

  @Input() tree: PropertiesMenuItem[] = [];

  constructor(private scroller: ViewportScroller, private router: Router, private sidebar: SideBarService) { }

  ngOnInit(): void {
  }

  go(path: PropertiesMenuItem) {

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
