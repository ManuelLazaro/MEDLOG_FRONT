import {AfterViewInit, Component} from '@angular/core';
import {DecimalPipe, NgClass, SlicePipe} from "@angular/common";
import {FechaHoraFormatPipe} from "@root/registrocpe/shared/pipes/fecha-hora-format.pipe";
import {NgxPaginationModule} from "ngx-pagination";
import {TituloPaginaComponent} from "@root/registrocpe/shared/components/titulo-pagina/titulo-pagina.component";
import {ReporteContaFacturasModel} from "@root/registrocpe/modules/contabilizar/models/ReporteContaFacturasModel";
import {ContabilizacionService} from "@root/registrocpe/modules/contabilizar/service/contabilizacion.service";
import {LoadingService} from "@root/main/shared/services/loading/loading.service";
import {tituloContaFacFB06} from "@root/registrocpe/modules/contabilizar/shared/constantes/titulo-contabilizar-factura";
import {
  DetalleFacturaFb06Component
} from "@root/registrocpe/modules/contabilizar/components/facturas/detalle-factura-fb06/detalle-factura-fb06.component";
import {DialogService} from "primeng/dynamicdialog";
import {
  ModalBusquedaComponent
} from "@root/registrocpe/modules/contabilizar/shared/components/modal-busqueda/modal-busqueda.component";

@Component({
  selector: 'app-contabilizar-fb06',
  standalone: true,
  imports: [TituloPaginaComponent, NgClass, FechaHoraFormatPipe, NgxPaginationModule, DecimalPipe, SlicePipe, DetalleFacturaFb06Component],
  providers: [DialogService],
  templateUrl: './contabilizar-fb06.component.html',
  styleUrl: './contabilizar-fb06.component.scss'
})
export class ContabilizarFb06Component implements AfterViewInit {
  currentPage: number = 1;
  data: ReporteContaFacturasModel[] = []
  temp: ReporteContaFacturasModel[] = []
  public sizeLimit = 10
  escenariosData: any[] = [];
  protected readonly tituloContaFac = tituloContaFacFB06;

  constructor(private contaService: ContabilizacionService, private loadingService: LoadingService, private dialog: DialogService) {
  }

  ngAfterViewInit(): void {



  }

  ngOnInit(): void {
    this.loadData()
  }

  loadData() {
    this.loadingService.show()
    this.contaService.getReporteFacturasContafb06().subscribe(value => {
      this.data = value.data.map(value1 => {
        value1.tempdata = null;
        return value1;
      });

      let escenarios = this.data.map(b => b.escenario);
      this.escenariosData = escenarios.filter((value, index, self) => self.indexOf(value) === index);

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

  togleRow(item: ReporteContaFacturasModel, rowElement: HTMLTableRowElement) {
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

  cambiarScenario(value: string) {
    console.log(value)
    this.filterGlobal(value, "escenario")
  }
}
