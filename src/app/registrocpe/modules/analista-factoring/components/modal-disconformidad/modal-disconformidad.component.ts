import {
  AfterViewInit,
  Component,
  OnInit
} from '@angular/core';
import {
  DynamicDialogConfig,
  DynamicDialogRef
} from "primeng/dynamicdialog";
import {
  AnalistaSunatService
} from "@root/registrocpe/modules/analista-factoring/services/analista-sunat.service";
import moment
  from "moment-timezone";

@Component({
  selector: 'app-modal-disconformidad',
  standalone: false,

  templateUrl: './modal-disconformidad.component.html',
  styleUrl: './modal-disconformidad.component.scss'
})
export class ModalDisconformidadComponent implements OnInit, AfterViewInit {
  selectedData:any=1;
  statusSelected:boolean=false
  statusbutton:boolean=false
  base64Result: string | null = null;
  archivo: any = {};
  id: any;
  data: any;
  title:string="";

  constructor(private service: AnalistaSunatService, private conf: DynamicDialogConfig, public ref: DynamicDialogRef,) {

    this.id = this.conf.data.id;
    this.title = this.conf.data.title;
    this.service.cargarDetalles(this.id).subscribe((value:any) => {
      this.data = value;
      let fecha =moment(value.fechaEnvio, 'YYYY-MM-DDTHH:mm:ss.SSS').format('DD.MM.YYYY');
      let hora =moment(value.fechaEnvio, 'YYYY-MM-DDTHH:mm:ss.SSS').format('HH:mm');
      this.data.data="        Actualizado " +fecha + " en "+ hora + "\n" + "        Descripción del problema" + "\n        " + value?.data;

    })

  }

  ngOnInit(): void {

  }
  fileSize:string="";

  descargarAdjunto() {

// Decodificar Base64 a bytes
    const byteCharacters = atob(this.data.file);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);

// Crear Blob
    const blob = new Blob([byteArray], { type: 'application/octet-stream' });

// Crear URL de Objeto
    const blobUrl = URL.createObjectURL(blob);

// Descargar archivo (opcional)
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = 'archivo.'+this.data.extension; // Nombre del archivo
    link.click();

// Liberar URL de Objeto (importante para evitar memory leaks)
    URL.revokeObjectURL(blobUrl);
  }
  getFileSizeFromBase64(base64String: string) {
    // Remove the data URL prefix (e.g., "data:image/jpeg;base64,")
    const base64WithoutPrefix = base64String;
    // Calculate the size in bytes (1 byte = 8 bits)
    const fileSizeInBytes = (base64WithoutPrefix.length * 3) / 4 - (base64WithoutPrefix.indexOf('=') > 0 ? 2 : 0);
    // Calculate the size in kilobytes (1 kilobyte = 1024 bytes)
    const fileSizeInKB = fileSizeInBytes / 1024;
    this.fileSize= fileSizeInKB.toFixed(2) + " KB";
  }

  ngAfterViewInit(): void {
    this.getFileSizeFromBase64(this.data.file);
  }
}
