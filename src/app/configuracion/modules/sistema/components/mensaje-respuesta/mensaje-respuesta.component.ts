import { Component } from '@angular/core';
import {
  DefaultConfigurationComponent
} from "@root/configuracion/modules/sistema/shared/default-configuration/default-configuration.component";
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule
} from "@angular/forms";
import {
  NgIf,
  NgStyle
} from "@angular/common";
import {
  DomSanitizer,
  SafeHtml
} from "@angular/platform-browser";
import {
  MensajesAutomaticosQueryService
} from "@root/configuracion/modules/sistema/service/mensajes-automaticos-query.service";
import {
  MensajeAutomaticoModel
} from "@root/configuracion/modules/sistema/models/MensajeAutomaticoModel";
import {
  SafeHtmlPipe
} from "@root/registrocpe/shared/pipes/safeHtmlPipe";
import {
  EditorComponent
} from "ngx-monaco-editor-v2";


@Component({
  selector: 'app-mensaje-respuesta',
  standalone: true,
  imports: [
    DefaultConfigurationComponent,
    ReactiveFormsModule,
    NgIf,
    FormsModule,
    SafeHtmlPipe,
    EditorComponent,
    NgStyle
  ],
  templateUrl: './mensaje-respuesta.component.html',
  styleUrl: './mensaje-respuesta.component.scss',
  providers:[MensajesAutomaticosQueryService]
})
export class MensajeRespuestaComponent {

  propiedades: any = {
    icono: "fas fa-envelope",
    titulo: "Configuracion Respuesta Automatica",
  };

  editorOptions = {theme: 'vs', language: 'html', minimap: {
      enabled: false ,  automaticLayout: true,
    },};

  data:MensajeAutomaticoModel[]=[];



  constructor(private fb: FormBuilder, private sanitizer: DomSanitizer,private service:MensajesAutomaticosQueryService) {

    this.service.cargarMensajes().subscribe(value => {
      this.data=value.data;
    })



  }

  onTemplateChange(event: any) {

  }


  guardarPlantilla() {

    console.log(this.data)

  }
}
