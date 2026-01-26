import {Component} from '@angular/core';
import {DatePipe, DecimalPipe, NgClass, NgStyle, SlicePipe, UpperCasePipe} from "@angular/common";
import {
  DetalleFacturaComponent
} from "@root/registrocpe/modules/contabilizar/components/facturas/detalle-factura/detalle-factura.component";
import {FechaHoraFormatPipe} from "@root/registrocpe/shared/pipes/fecha-hora-format.pipe";
import {NgxPaginationModule} from "ngx-pagination";
import {TituloPaginaComponent} from "@root/registrocpe/shared/components/titulo-pagina/titulo-pagina.component";
import {ReporteContaFacturasModel} from "@root/registrocpe/modules/contabilizar/models/ReporteContaFacturasModel";
import {LoadingService} from "@root/main/shared/services/loading/loading.service";
import {CargaManualService} from "@root/registrocpe/modules/carga-manual/services/carga-manual.service";
import {FormsModule} from "@angular/forms";
import {UtilService} from "@root/main/core/services/util.service";

@Component({
  selector: 'app-carga-manual',
  standalone: true,
  imports: [TituloPaginaComponent, NgClass, FechaHoraFormatPipe, NgxPaginationModule, DetalleFacturaComponent, DecimalPipe, SlicePipe, FormsModule, DatePipe, NgStyle, UpperCasePipe],
  templateUrl: './carga-manual.component.html',
  styleUrl: './carga-manual.component.scss'
})
export class CargaManualComponent {
  currentPage: number = 1;
  data: any[] = []
  temp: any[] = []
  public sizeLimit = 10

  protected readonly tituloContaFac = {
    titulo: "Verficacion CPE : Carga Manual", e: "e"
  };

  constructor(private contaService: CargaManualService, private loadingService: LoadingService,private utilService:UtilService) {
  }

  ngOnInit(): void {
    this.loadData()
  }

  loadData() {
    this.loadingService.show()
    this.contaService.getCargasManuales().subscribe(value => {
      this.data = value.data.map(value1 => {
        value1.tempdata = null;
        return value1;
      });


      this.temp = value.data.map(value1 => {
        value1.tempdata = null;
        return value1;
      })

      this.loadingService.hide()
    }, error => {
      this.loadingService.hide()
    }, () => {
      this.loadingService.hide()
    })
  }

  files:File[]=[];

  downloadLocalFile(file: File) {
    const url = URL.createObjectURL(file);   // Crea URL temporal
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;                  // Nombre del archivo
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);                 // Limpia memoria
  }

  cargarArchivos($event: any) {
    this.files = $event.target.files;
    this.data=this.data.filter(a=>!a.manual)
    this.temp=this.data.filter(a=>!a.manual)

    for (let i = 0; i < this.files.length; i++) {

      let value = this.files[i];

      this.data.push({
        open: false,
        nombre_archivo: value.name,
        fecha_carga: new Date(),
        cargado_por:this.utilService.currentUser.userInfo.username,
        estado: "PENDIENTE SUBIR AL SERVIDOR",
        manual:true,
        file:value
      })

    }
    this.temp=[...this.data]



  }

  filterGlobal(value: string, contains: string) {
    if (value.trim().length == 0) {
      this.data = this.temp;
      return;
    }

    if (this.data.length > 0) {
      this.currentPage = 1;
      let campos = Object.keys(this.data[0]);
      //search contains in all fields
      this.data = this.temp.filter((item: any) => {
        let found = false;
        campos.forEach((campo: any) => {
          if (item[campo] != null && item[campo].toString().toLowerCase().includes(value.toLowerCase())) {
            found = true;
          }
        });
        return found;
      });
    }
  }

  togleRow(item: any, rowElement: HTMLTableRowElement) {
    let oldstatus = item.open;

    this.data.forEach(value => {
      value.open = false;
    })
    item.open = !oldstatus;
  }

  cambiar(value: string) {
    console.log(value)
    this.sizeLimit = parseInt(value)
  }

  subirArchivos() {

    let archivosPendientes=this.temp.filter(a=>a.manual).map(a=>a.file);

    this.contaService.upload(archivosPendientes).subscribe(value => {

      alert(value.message)
      this.loadData()

    })





  }


}
