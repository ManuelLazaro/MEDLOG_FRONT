import {Component, Input, OnInit} from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from "@angular/forms";

import {MessageService} from "primeng/api";
import {DynamicDialogConfig, DynamicDialogRef} from "primeng/dynamicdialog";
import {
  UserService
} from "@root/configuracion/modules/administracion-usuarios/services/user.service";
import {
  LoadingService
} from "@root/main/shared/services/loading/loading.service";
import {
  NgClass
} from "@angular/common";

@Component({
  selector: 'app-actualizar-clave',
  templateUrl: './actualizar-clave.component.html',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    NgClass
  ],
  styleUrls: ['./actualizar-clave.component.scss']
})
export class ActualizarClaveComponent implements OnInit {


  data:any;

  grupo!:FormGroup;

  constructor(private builder:FormBuilder, private service:UserService, private loading:LoadingService, private message:MessageService,
              public ref1: DynamicDialogRef, public config: DynamicDialogConfig) {


    this.data = this.config.data?.idUsuario;


    this.grupo =this.builder.group({

      newPassword:new FormControl("",control => {

        control.setValidators([Validators.required,Validators.minLength(2),]);
        return control;

      })


    });
  }

  ngOnInit(): void {




  }

  get controls(){
    return this.grupo.controls;
  }

  submit(){


    if(this.grupo.valid){

      this.loading.show();
      this.service.cambiarClave(this.data,this.controls['newPassword'].value).subscribe(value => {


        if(value.code==1){

          alert(value?.mensaje)

        }else{
          alert(value?.mensaje)

        }

        this.loading.hide();




      },error => {


        alert("Algo sucedio intentelo denuevo");

        this.loading.hide();
      })

    }


  }

}
