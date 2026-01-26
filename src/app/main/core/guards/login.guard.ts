import {CanActivateFn, Router} from '@angular/router';
import {inject} from "@angular/core";
import {
  UtilService
} from "@root/main/core/services/util.service";
import {
  CurrentUserModel
} from "@root/main/core/models/CurrentUserModel";


export const loginGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const utilService = inject(UtilService);

  const currentUser: CurrentUserModel = utilService.currentUser;


  if(currentUser!=undefined){
    router.navigate(['/home']);
    return false;
  }
  return true;
};
