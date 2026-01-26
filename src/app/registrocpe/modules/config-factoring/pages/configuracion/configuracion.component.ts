import {AfterViewInit, Component} from '@angular/core';
import {
  DefaultTableConfigurationComponent
} from "@root/configuracion/modules/sistema/components/default-table-configuration/default-table-configuration.component";
import {NgStyle} from "@angular/common";
import {
  RespuestaAutomaticaComponent
} from "@root/configuracion/modules/sistema/components/respuesta-automatica/respuesta-automatica.component";
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {NzInputDirective} from "ng-zorro-antd/input";
import {NzOptionComponent, NzSelectComponent} from "ng-zorro-antd/select";
import {ChipsModule} from "primeng/chips";
import {NzPopconfirmDirective} from "ng-zorro-antd/popconfirm";
import {ConfigFactoringService} from "@root/registrocpe/modules/config-factoring/services/config-factoring.service";
import {ConfigFactoringModel} from "@root/registrocpe/modules/config-factoring/models/ConfigFactoringModel";
import {TableDefaultModel} from "@root/configuracion/modules/sistema/models/TableConfigurationDefaultModel";
import {ConfigurationService} from "@root/configuracion/modules/sistema/service/configuration.service";
import {EditorComponent} from "ngx-monaco-editor-v2";
import {SafeHtmlPipe} from "@root/registrocpe/shared/pipes/safeHtmlPipe";
import {catchError, forkJoin, map} from "rxjs";
import {switchMap} from "rxjs/operators";
import {NzSpinComponent} from "ng-zorro-antd/spin";

@Component({
  selector: 'app-configuracion',
  standalone: true,
  imports: [DefaultTableConfigurationComponent, RespuestaAutomaticaComponent, FormsModule, NzInputDirective, NzSelectComponent, NzOptionComponent, ChipsModule, ReactiveFormsModule, NzPopconfirmDirective, EditorComponent, SafeHtmlPipe, NgStyle, NzSpinComponent],
  templateUrl: './configuracion.component.html',
  styleUrl: './configuracion.component.scss',
  providers: [ConfigFactoringService, ConfigurationService]
})
export class ConfiguracionComponent implements AfterViewInit {

  loading: boolean = true;
  formDataDatos: any = {
    asunto_conformidad: '',
    asunto_disconformidad: '',
    cuerpo_correo_conformidad: '',
    cuerpo_correo_disconformidad: '',
    cuerpo_pdf_disconformidad: '',
    motivo_disconformidad: 1,
    lista_blanca: [],
    ruta_carpeta_archivos_enviados: '',
    sustento_disconformidad: '',
    para_factoring: []
  };

  keyselected: string = "configuracion_factoring";

  config: TableDefaultModel[] = [{
    titulo: "ID", field: "id", tipo: "texto"
  }, {
    titulo: "Usuario", field: "username", tipo: "texto"
  }, {
    titulo: "Contraseña", field: "password", tipo: "texto"
  }, {
    titulo: "Client ID", field: "clientId", tipo: "texto"
  }, {
    titulo: "Client Secret", field: "clientSecret", tipo: "texto"
  }, {
    titulo: "Scope", field: "scope", tipo: "texto"
  }, {
    titulo: "Grant Type", field: "grantType", tipo: "texto"
  }, {
    titulo: "RUC", field: "ruc", tipo: "texto"
  }, {
    titulo: "URL API", field: "urlApi", tipo: "texto"
  }];


  dtageneral: any[] = [];

  data!: ConfigFactoringModel;

  data_mensajes: any;

  mensajes_resource = "message-configuracion";
  editorOptions = {
    theme: 'vs', language: 'html', minimap: {
      enabled: false, automaticLayout: true,
    },
  };


  constructor(private service: ConfigFactoringService, private serviceGeneral: ConfigurationService) {

  }

  ngAfterViewInit() {

    this.service.cargarConfigFactoring().pipe(switchMap(value => {
      this.data = value.data;

      this.formDataDatos = {
        asunto_conformidad: this.data?.asunto_conformidad || '',
        asunto_disconformidad: this.data?.asunto_disconformidad || '',
        cuerpo_correo_conformidad: this.data?.cuerpo_correo_conformidad || '',
        cuerpo_correo_disconformidad: this.data?.cuerpo_correo_disconformidad || '',
        motivo_disconformidad: this.data?.motivo_disconformidad || '',
        ruta_carpeta_archivos_enviados: this.data?.ruta_carpeta_archivos_enviados || '',
        sustento_disconformidad: this.data?.sustento_disconformidad || '',
        lista_blanca: this.parseJSONSafe(this.data?.lista_blanca),
        para_factoring: this.parseJSONSafe(this.data?.para_conformidad)
      };

      // Realiza ambas peticiones en paralelo
      return forkJoin({
        dtageneral: this.serviceGeneral.getTableConfiguration(this.keyselected),
        data_mensajes: this.serviceGeneral.getTableConfiguration(this.mensajes_resource)
      });
    }), map(({dtageneral, data_mensajes}) => {
      this.dtageneral = dtageneral.data;
      this.data_mensajes = data_mensajes.data;
      this.loading = false;
    }), catchError(error => {
      console.error('Error en la carga de datos:', error);
      this.loading = false;
      return [];
    })).subscribe();


  }

  guardar() {
    console.log(this.formDataDatos)
    this.service.guardarConfiFactoring(this.formDataDatos).subscribe(value => {
      alert(value.message)
    })

  }

  private parseJSONSafe(value: string): any {
    try {
      return JSON.parse(value);
    } catch (error) {
      console.warn('Error al parsear JSON:', error);
      return null;
    }
  }
}
