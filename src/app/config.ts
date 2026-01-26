import {Injectable} from '@angular/core';
import {environment} from "../environments/environment.development";



@Injectable()
export class Config {
  static get API_URL(): string {
    try {
      const override = localStorage.getItem('DAZZLE_API_URL_OVERRIDE');
      if (override && override.trim().length > 0) {

        return override;
      }
    } catch (e) {
      console.log(e)
    }
    return environment.apiUrlDazzle;
  }
  static get API_URL_ADDON(): string {
    return environment.apiUrlAddon;
  }


  static get SECRET_KEY(): string {
    return '4xy4_570x4x3';
  }
  static get INTRANET_KEY(){
    return "eyJ-Aa5.sq4x38fw191&_xy7x:70x";
  }


}
