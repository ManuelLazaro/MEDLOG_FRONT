import { Component, Input, OnInit, ViewEncapsulation } from '@angular/core';

import { Router } from "@angular/router";
import {
  SideBarService
} from "@root/main/shared/services/sidebar/side-bar.service";
import {
  PropertiesDashboardItem
} from "@root/main/shared/models/PropertiesDashboardItem";




@Component({
  selector: 'dazzle-dashboard-list',
  templateUrl: './dashboard-list.component.html',
  styleUrls: ['./dashboard-list.component.scss'],
})
export class DashboardListComponent implements OnInit {

  @Input()
  gre: PropertiesDashboardItem[] = [];

  constructor(private router: Router, private sidebar: SideBarService) {

  }

  ngOnInit(): void {
  }

  go(item: any) {
    this.sidebar.setStatusToggle(false);
    console.log(item.path);
    this.router.navigate([item.path]);

  }
}
