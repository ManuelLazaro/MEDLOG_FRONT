import { Component } from '@angular/core';

import {
  Router,
  RouterOutlet
} from "@angular/router";

import {JsonPipe} from "@angular/common";
import {
  HeaderComponent
} from "@root/main/shared/components/header/header.component";
import {
  SidebarComponent
} from "@root/main/shared/components/sidebar/sidebar.component";
import {
  DashboardModule
} from "@root/main/modules/dashboard/dashboard.module";
import {
  SideBarService
} from "@root/main/shared/services/sidebar/side-bar.service";


@Component({
  selector: 'dazzle-layout',
  standalone: true,
  imports: [
    HeaderComponent,
    RouterOutlet,
    SidebarComponent,
    DashboardModule,
    JsonPipe
  ],
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.scss'
})
export class LayoutComponent {

  constructor(public sideBarService:SideBarService,private router:Router) {
  }

  callMf() {

    this.router.navigate(['/home/dashboard/config']);
  }
}
