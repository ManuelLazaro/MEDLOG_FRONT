import {
  Component,
  Input
} from '@angular/core';
import {
  ConfigurationService
} from "@root/configuracion/modules/sistema/service/configuration.service";
import {
  PadronesService
} from "@root/configuracion/modules/sistema/service/padrones.service";
import {
  NzUploadComponent,
  NzUploadFile
} from "ng-zorro-antd/upload";
import {
  NzButtonComponent
} from "ng-zorro-antd/button";
import {
  NzMessageService
} from "ng-zorro-antd/message";
import {
  NzIconDirective
} from "ng-zorro-antd/icon";

@Component({
  selector: 'app-padrones',
  standalone: true,
  imports: [
    NzUploadComponent,
    NzButtonComponent,
    NzIconDirective
  ],
  templateUrl: './padrones.component.html',
  providers:[PadronesService,NzMessageService],
  styleUrl: './padrones.component.scss'
})
export class PadronesComponent {

  uploading = false;
  fileList: NzUploadFile[] = [];


  @Input()
  objectName:string="";

  constructor(private service:PadronesService,   private msg: NzMessageService) {
  }

  beforeUpload = (file: NzUploadFile): boolean => {

    if(this.fileList.length>0){
        this.fileList=[];
    }

    this.fileList = this.fileList.concat(file);
    return false;
  };

  handleUpload(): void {
    const formData = new FormData();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    this.fileList.forEach((file: any) => {
      formData.append('file', file);
    });
    formData.append('name',this.objectName);
    this.uploading = true;

    this.service.cargarTxt(formData,this.objectName)
        .subscribe(
            () => {
              this.uploading = false;
              this.fileList = [];
              this.msg.success('upload successfully.');
            },
            () => {
              this.uploading = false;
              this.msg.error('upload failed.');
            }
        );
  }


}
