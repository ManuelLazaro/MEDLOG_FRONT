import { Component, OnInit, Renderer2 } from '@angular/core';

import { Router } from "@angular/router";

import {
  JsonPipe,
  NgIf,
  UpperCasePipe
} from "@angular/common";
import {
  SideBarService
} from "@root/main/shared/services/sidebar/side-bar.service";
import {
  AuthModel
} from "@root/main/shared/models/AuthModel";
import {
  UtilService
} from "@root/main/core/services/util.service";
import {
  AuthService
} from "@root/main/modules/auth/services/auth.service";

@Component({
  selector: 'dazzle-header',
  standalone: true,
  imports: [
    NgIf,
    JsonPipe,
    UpperCasePipe
  ],
  providers: [AuthService],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss'
})
export class HeaderComponent implements OnInit {

  active: boolean = false;



  activeout = false;

  constructor(private authService: AuthService, private readonly render: Renderer2, public sidebarService: SideBarService, private router: Router, private readonly utilService: UtilService
  ) {

    this.user = this.utilService.currentUser.userInfo


  }
  ngOnInit(): void {
  }
  user: any;


  /*user!:AuthModel;*/


  toggle() {

    this.sidebarService.toggleSidebar();

  }

  dropdown() {

    this.activeout = !this.activeout;

  }

  logout() {

    this.authService.logout().subscribe(value => {
      localStorage.clear();
      sessionStorage.clear();
      this.router.navigate(['']);
    }, error => {
      localStorage.clear();
      sessionStorage.clear();
      this.router.navigate(['']);
    })




  }
}
