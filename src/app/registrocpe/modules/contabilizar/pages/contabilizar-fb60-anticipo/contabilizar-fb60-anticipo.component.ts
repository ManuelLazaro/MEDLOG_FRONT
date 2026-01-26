import { Component } from '@angular/core';
import {DecimalPipe, NgClass, SlicePipe} from "@angular/common";
import {
    DetalleFacturaFb06Component
} from "@root/registrocpe/modules/contabilizar/components/facturas/detalle-factura-fb06/detalle-factura-fb06.component";
import {FechaHoraFormatPipe} from "@root/registrocpe/shared/pipes/fecha-hora-format.pipe";
import {NgxPaginationModule} from "ngx-pagination";
import {TituloPaginaComponent} from "@root/registrocpe/shared/components/titulo-pagina/titulo-pagina.component";
import {DialogService} from "primeng/dynamicdialog";
import {
  ReporteContaFacturasModel,
  ReporteLiquidacionesModel
} from "@root/registrocpe/modules/contabilizar/models/ReporteContaFacturasModel";
import {
  tituloContaFacFB06,
  tituloContaFacFB60Anticipo
} from "@root/registrocpe/modules/contabilizar/shared/constantes/titulo-contabilizar-factura";
import {ContabilizacionService} from "@root/registrocpe/modules/contabilizar/service/contabilizacion.service";
import {LoadingService} from "@root/main/shared/services/loading/loading.service";
import {
  DetalleFacturaAnticipoComponent
} from "@root/registrocpe/modules/contabilizar/components/facturas/detalle-factura-anticipo/detalle-factura-anticipo.component";

@Component({
  selector: 'app-contabilizar-fb60-anticipo',
  standalone: true,
  imports: [TituloPaginaComponent, NgClass, FechaHoraFormatPipe, NgxPaginationModule, DecimalPipe, SlicePipe, DetalleFacturaFb06Component, DetalleFacturaAnticipoComponent],
  providers: [DialogService],
  templateUrl: './contabilizar-fb60-anticipo.component.html',
  styleUrl: './contabilizar-fb60-anticipo.component.scss'
})
export class ContabilizarFb60AnticipoComponent {
  currentPage: number = 1;
  data: ReporteLiquidacionesModel[] = []
  temp: ReporteLiquidacionesModel[] = []
  public sizeLimit = 10
  escenariosData: any[] = [];
  protected readonly tituloContaFac = tituloContaFacFB60Anticipo;

  constructor(private contaService: ContabilizacionService, private loadingService: LoadingService, private dialog: DialogService) {
  }

  ngAfterViewInit(): void {



  }

  ngOnInit(): void {
    this.loadData()
  }

  loadData() {
    this.loadingService.show()
    this.contaService.getReporteFacturasContaLiquidaciones().subscribe(value => {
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

  togleRow(item: ReporteLiquidacionesModel, rowElement: HTMLTableRowElement) {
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
