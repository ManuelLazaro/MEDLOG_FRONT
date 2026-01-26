import { Component } from '@angular/core';
import {
  Router,
  RouterOutlet
} from '@angular/router';
import {
  NgxSpinnerComponent,
  NgxSpinnerService
} from "ngx-spinner";
import {
  LoadingService
} from "@root/main/shared/services/loading/loading.service";
import {
  SwUpdate
} from "@angular/service-worker";

@Component({
  selector: 'app-root',
  standalone: true,
    imports: [RouterOutlet, RouterOutlet, NgxSpinnerComponent],
  providers:[NgxSpinnerService,LoadingService],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'Dazzle DEV';
  updateAvailable = false;

  constructor(private updates: SwUpdate,private router:Router) {
    if (this.updates.isEnabled) {
      this.activateUpdatesInBackground();
    }
  }

  private activateUpdatesInBackground() {
   /* this.updates.versionUpdates.subscribe(event => {
      if (event.type === 'VERSION_READY') {
        this.updates.activateUpdate().then(() => {
          console.log('Nueva versión activada en segundo plano.');
          localStorage.clear();
          sessionStorage.clear();
          this.router.navigate(['']).then(value => {
            document.location.reload();
          }).catch(reason => {
            document.location.reload();
          })

        });
      }
    });*/
  }

}
