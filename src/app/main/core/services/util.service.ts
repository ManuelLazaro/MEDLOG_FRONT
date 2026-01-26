import {Injectable} from '@angular/core';

import {AES, enc} from 'crypto-js';

import {CurrentUserModel} from "../models/CurrentUserModel";
import {
  Config
} from "@root/config";



@Injectable({
  providedIn: 'any',
})
export class UtilService {
  private readonly intranetStorageName: string =
    'eyJ-Aa5.sq4x38fw191&_xy7x:70x';

  constructor() {
  }

  get currentUser(): CurrentUserModel {
    return this.getLocalStorage(this.intranetStorageName);
  }

  set currentUser(values: any) {
    this.setLocalStorageStorage(
      this.intranetStorageName,
      new CurrentUserModel(values)
    );
  }

  setLocalStorageStorage(key: string, value: any): void {
    const values = {
      ...this.getLocalStorage(key),
      ...value,
    };

    const encrypt = AES.encrypt(
      JSON.stringify(values),
      Config.SECRET_KEY
    ).toString();

    try {
      localStorage.setItem(key, encrypt);

    } catch (e) {

    }

  }

  getLocalStorage(key: string): any {

    const session = localStorage.getItem(key);

    if (!session) {
      return undefined;
    }

    const decrypt = AES.decrypt(session, Config.SECRET_KEY);
    const originalText = decrypt.toString(enc.Utf8);
    let value=JSON.parse(originalText);

    return value;
  }
}
