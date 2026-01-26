import {
    Component,
    OnInit,
    signal,
    WritableSignal
} from '@angular/core';
import {
    CdkFixedSizeVirtualScroll,
    CdkVirtualForOf,
    CdkVirtualScrollViewport,
    ScrollingModule
} from "@angular/cdk/scrolling";
import {
    CorreoItemComponent
} from "@root/registrocpe/modules/bandeja-documentos/components/correo-item/correo-item.component";
import {
    DetalleCorreoComponent
} from "@root/registrocpe/modules/bandeja-documentos/components/detalle-correo/detalle-correo.component";
import {
    FormBuilder,
    FormControl,
    FormGroup,
    ReactiveFormsModule
} from "@angular/forms";
import {
    CorreoBandejaModel
} from "@root/registrocpe/modules/bandeja-documentos/models/DetalleCorreoModel";
import {
    BandejaQueryService
} from "@root/registrocpe/modules/bandeja-documentos/service/bandeja-query.service";
import {
    LoadingService
} from "@root/main/shared/services/loading/loading.service";
import moment
    from "moment-timezone";
import {
    JsonPipe,
    NgClass
} from "@angular/common";
import {
    InfiniteScrollDirective
} from "ngx-infinite-scroll";

@Component({
  selector: 'app-recepcion-exteriores',
  standalone: true,
    imports: [DetalleCorreoComponent, CorreoItemComponent, ReactiveFormsModule, CdkVirtualForOf, CdkFixedSizeVirtualScroll, ScrollingModule, JsonPipe, NgClass, InfiniteScrollDirective],
    providers: [BandejaQueryService],
  templateUrl: './recepcion-exteriores.component.html',
  styleUrl: './recepcion-exteriores.component.scss'
})
export class RecepcionExterioresComponent implements OnInit {

    grupo: FormGroup
    correos: CorreoBandejaModel[] = [];
    correosTemp: any[] = [];
    changeDetalle: WritableSignal<number> = signal(0);
    active: any = false;
    emailFiltros: any[] = [];

    constructor(private builder: FormBuilder, private correoService: BandejaQueryService, private loadingService: LoadingService) {
        this.grupo = this.builder.group({
            correo: new FormControl(''),
            fecha_fin: new FormControl(""),
            fecha_ini: new FormControl(""),
            cuenta_correo: new FormControl(""),
        })
    }

    ngOnInit(): void {
        this.loadData()
    }

    search() {

    }

    distinctEmailConfig(data: any[]) {

        this.emailFiltros = data.map((item: any) => item.emailconfig).filter((value, index, self) => self.indexOf(value) === index);
    }

    loadData() {
        this.loadingService.show();
        this.correoService.obtenerCorreosExteriores().subscribe(value => {
            this.correos = value.data;
            this.correosTemp = value.data;
            this.distinctEmailConfig(this.correos);
            this.loadingService.hide();
        }, error => {
            this.loadingService.hide();
        }, () => {
            this.loadingService.hide();

        })
    }


    reloadData({target}: Event) {
        const valor = (<HTMLInputElement>target).value;
        if (valor == ''){


            this.correos = this.correosTemp;

        } else {
            this.loadingService.show();

            this.correos=this.correosTemp.filter((item: any) => item.asunto.toUpperCase().includes(valor.toUpperCase()) || item.envia.toUpperCase().includes(valor.toUpperCase()) || item.estadoValidacion.toUpperCase().includes(valor.toUpperCase()) || item.fecha.toUpperCase().includes(valor.toUpperCase()) || item.hora.toUpperCase().includes(valor.toUpperCase()) || item.emailconfig.toUpperCase().includes(valor.toUpperCase()) || item.code.toUpperCase().includes(valor.toUpperCase()));
            this.loadingService.hide();
        }
    }

    cargarDetalle(item: any) {

        this.changeDetalle.update(value => {
            return item.id;
        });
    }

    buscarDataPorFecha(fechaini: any, fechafin: any) {
        if (fechaini.value == '' || fechafin.value == '') {
            fechaini.value = "";
            fechafin.value = "";
            this.correos = this.correosTemp;
            return;
        }
        this.loadingService.show();

        this.correos=this.correosTemp.filter((item: any) => {
            const fechaa = moment(item.fecha, "DD/MM/YYYY").format("YYYY-MM-DD");
            return fechaa >= fechaini.value && fechaa <= fechafin.value
        })
        this.loadingService.hide();
        /*  this.correoService.obtenerCorreos().subscribe(value => {
              this.correos = value.data.filter((item: any) => {
                  const fechaa = moment(item.fecha, "DD/MM/YYYY").format("YYYY-MM-DD");
                  return fechaa >= fechaini.value && fechaa <= fechafin.value
              });
              this.loadingService.hide();
          }, error => {
              this.loadingService.hide();
          }, () => {
              this.loadingService.hide();

          })*/


    }
    previousScrollTop = 0;
    aplicarFiltro(value: string) {

        if(value == ''){
            this.correos = this.correosTemp;
            return;
        }

        this.loadingService.show();
        this.correos=this.correosTemp.filter((item: any) => String(item.emailconfig).toLowerCase().includes(value.toLowerCase()));
        this.loadingService.hide();

    }

    cargaMaxima(event: any) {
        const element = event.target;
        if(element!=null){
            const currentPosition = element.scrollTop + element.offsetHeight;
            const maxPosition = element.scrollHeight;

            // Detectar si el usuario está desplazándose hacia abajo
            if (element.scrollTop > this.previousScrollTop) {
                // Si el scroll llega a la mitad o más y se está desplazando hacia abajo
                if (currentPosition >= maxPosition * 0.8) {
                    console.log(this.correos)
                    const lastTime = this.correos[this.correos.length - 1].fechadata;
                    const id = this.correos[this.correos.length - 1].id;

                    this.loadingService.show()
                    this.correoService.cargarMaxima(lastTime,id).subscribe(value => {

                        this.correos=this.correos.concat(value.data);


                    },error => {
                        this.loadingService.hide()
                    },() => {
                        this.loadingService.hide()
                    })
                }
            }
            this.previousScrollTop = element.scrollTop;
        }



    }
}

