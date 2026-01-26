import {
  Component,
  Input,
  OnInit
} from '@angular/core';
import {
  ConfigurationService
} from "@root/configuracion/modules/sistema/service/configuration.service";
import {
  NzMessageService
} from "ng-zorro-antd/message";
import {
  NzModalService
} from "ng-zorro-antd/modal";
import {
  DefaultConfigurationComponent
} from "@root/configuracion/modules/sistema/shared/default-configuration/default-configuration.component";
import {
  NgIf
} from "@angular/common";
import {
  NzButtonComponent
} from "ng-zorro-antd/button";
import {
  NzDatePickerComponent
} from "ng-zorro-antd/date-picker";
import {
  NzIconDirective
} from "ng-zorro-antd/icon";
import {
  NzInputDirective
} from "ng-zorro-antd/input";
import {
  NzOptionComponent,
  NzSelectComponent
} from "ng-zorro-antd/select";
import {
  NzPopconfirmDirective
} from "ng-zorro-antd/popconfirm";
import {
  NzTableComponent,
  NzThMeasureDirective
} from "ng-zorro-antd/table";
import {
  FormsModule,
  ReactiveFormsModule
} from "@angular/forms";

@Component({
  selector: 'app-mensajes-sociedad',
  standalone: true,
  imports: [
    DefaultConfigurationComponent,
    NgIf,
    NzButtonComponent,
    NzDatePickerComponent,
    NzIconDirective,
    NzInputDirective,
    NzOptionComponent,
    NzPopconfirmDirective,
    NzSelectComponent,
    NzTableComponent,
    NzThMeasureDirective,
    ReactiveFormsModule,
    FormsModule
  ],
  templateUrl: './mensajes-sociedad.component.html',
  providers:[NzModalService],
  styleUrl: './mensajes-sociedad.component.scss'
})
export class MensajesSociedadComponent implements OnInit{


  data:any[]=[];

  propiedades: any = {
    icono: "fas fa-envelope",
    titulo: "Configuracion de Mensajes por Sociedad",
  };

  data_config:any=null;

  constructor(private service: ConfigurationService, private message: NzMessageService) {
  }


  ngOnInit() {


    this.service.getMessagePerCompanyDataParametros().subscribe(value1 => {
      this.data_config=value1.data;
      this.service.getMessagePerCompanyData().subscribe(value => {
        this.data=value.data;
        this.data=this.data.map(value2 => {
          value2.edicion=false;
          return value2;
        })
      })
    })


  }


  createMessage(type: string, text: string): void {
    this.message.create(type, `${text}`);
  }
  crear() {
    const nuevoRegistro = {edicion: true};
    this.data = [...this.data, nuevoRegistro];
  }

  showModal(item: any) {

  }

  borrar(item: any) {

    this.service.deleteMessagePerCompanyData(item.id).subscribe(value => {
        if(value.success){
            this.createMessage('success', 'Mensaje eliminado correctamente');
        }else{
            this.createMessage('error', value.message);
        }
        this.ngOnInit();
    },error => {
        this.createMessage('error', 'Error al eliminar el mensaje');
    });

  }


  guardar(item: any) {
    if (item.id == undefined) {
      this.service.createMessagePerCompanyData(item.id_empresa,item.id_mensaje).subscribe(value => {


        if(value.success){
          this.createMessage('success', 'Mensaje creado correctamente');
        }else{
            this.createMessage('error', value.message);
        }
        this.ngOnInit();
      },error => {
        this.createMessage('error', 'Error al crear el mensaje');
      })
    }
  }
}
