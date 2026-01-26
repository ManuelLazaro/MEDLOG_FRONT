import {jwtDecode} from "jwt-decode";


export class CurrentUserModel {
  jwtToken: string = '';
  permissions: Array<any> = [];
  userInfo: Partial<{
    username: string; role: string

  }> = {};


  constructor(payload: any) {

    this.jwtToken = payload.data.token;
    let dataDecode = jwtDecode(this.jwtToken) as any;
    this.userInfo = {
      username: dataDecode.USER, role: dataDecode.role
    };

    this.permissions = new String(dataDecode.access).split(",");


  }
}
