import {
    Component,
    Input,
    ViewEncapsulation
} from '@angular/core';
import {
    AngularGridInstance,
    AngularSlickgridModule,
    Column,
    ExtensionName,
    Formatter,
    Formatters,
    getOffset,
    GridOption,
    GridService,
    SlickDataView,
    SlickGrid,
    SlickRowDetailView
} from "angular-slickgrid";
import {
    AnalistaModel, AnalistaNCNDModel
} from "@root/registrocpe/modules/analista/models/AnalistaModel";
import {
    AnalistaQueryService
} from "@root/registrocpe/modules/analista/service/analista-query.service";
import {
    DialogService
} from "primeng/dynamicdialog";
import {
    LoadingService
} from "@root/main/shared/services/loading/loading.service";
import {
    EnviarCorreoCommandService
} from "@root/registrocpe/shared/service/enviar-correo-command.service";
import {
    StateAnalistaService
} from "@root/registrocpe/modules/analista/service/state-analista.service";
import moment
    from "moment-timezone";
import {
    colorEstado
} from "@root/registrocpe/modules/analista/shared/constantes/titulo-analista";
import {
    CorreosAnalistaModel
} from "@root/registrocpe/modules/analista/models/CorreosAnalistaModel";
import {
    SlickCustomTooltip
} from "@slickgrid-universal/custom-tooltip-plugin";
import {
    ContainerLoaderComponent
} from "@root/registrocpe/modules/analista/shared/components/container-loader/container-loader.component";
import {
    AnalistaDetalleComponent
} from "@root/registrocpe/modules/analista/components/detalle/analista-detalle/analista-detalle.component";
import {
    finalize,
    from,
    of
} from "rxjs";
import {
    DetalleCorreoComponent
} from "@root/registrocpe/modules/analista/shared/components/detalle-correo/detalle-correo.component";
import {
    EnviarCorreoComponent
} from "@root/registrocpe/modules/analista/shared/components/enviar-correo/enviar-correo.component";
import {
    DecimalPipe
} from "@angular/common";
import {
    ExcelExportService
} from '@slickgrid-universal/excel-export';
import {
    CambiarEstadoFinalComponent
} from "@root/registrocpe/modules/analista/shared/components/cambiar-estado-final/cambiar-estado-final.component";
@Component({
    selector: 'app-reporte-analista-ncnd',
    standalone: true,
    imports: [
        AngularSlickgridModule
    ],
    templateUrl: './reporte-analista-ncnd.component.html',
    styleUrl: './reporte-analista-ncnd.component.scss',
    providers: [DialogService],
    encapsulation: ViewEncapsulation.None
})
export class ReporteAnalistaNcndComponent {
    excelExportService: ExcelExportService;
    modalEmail: boolean = false;

    @Input() mensajes: any[] = [];
    @Input() data: AnalistaNCNDModel[] = [];
    columnas: Column[] = [];
    gridConfig!: GridOption;
    angularGrid!: AngularGridInstance;
    addon!: SlickRowDetailView;

    grid!: SlickGrid;
    gridService!: GridService;
    dataView!: SlickDataView;

    constructor(private analistaService: AnalistaQueryService, private dialog: DialogService, private loadingService: LoadingService, private correoService: EnviarCorreoCommandService, private stateAnalistaService: StateAnalistaService) {
        this.excelExportService = new ExcelExportService();
        this.generarColumnas();
        this.generarConfig();
    }

    test() {
        const rowDetailInstance = this.angularGrid.extensionService.getExtensionInstanceByName(ExtensionName.rowDetailView);
        let data = this.dataView.getItemById(21606);
        rowDetailInstance.collapseDetailView(data, false);
        rowDetailInstance.expandDetailView(data);

    }

    ngOnInit(): void {
        this.stateAnalistaService.analistaStateObservable.subscribe(value1 => {
            if (value1.comprobante != '' && this.angularGrid) {
                this.analistaService.loadByItem(value1.comprobante, value1.ruc, value1.codcompra).subscribe(value22 => {
                    const rowDetailInstance = this.angularGrid.extensionService.getExtensionInstanceByName(ExtensionName.rowDetailView);
                    value22.data.forEach((itemFounded: any) => {
                        console.log('[Reporte NCND] Received updated item:', itemFounded.id, 'Prefix:', itemFounded.prefix, 'Comprobante:', itemFounded.comprobante);

                        // 1. Intentar por ID primero
                        let itemById = this.dataView.getItemById(itemFounded.id);

                        // 2. FALLBACK: Si falla por mismatch de IDs, buscar por clave de negocio
                        if (!itemById) {
                            console.warn('[Reporte NCND] getItemById failed, searching by comprobante+ruc fallback...');
                            const allItems: any[] = this.dataView.getItems();
                            itemById = allItems.find((i: any) =>
                                i.comprobante === itemFounded.comprobante && i.ruc === itemFounded.ruc
                            );
                            if (itemById) {
                                console.log('[Reporte NCND] Found by comprobante+ruc. Grid ID:', itemById.id, 'Response ID:', itemFounded.id);
                            }
                        }

                        if (itemById) {
                            const gridItemId = itemById.id;
                            // 3. Mutar las propiedades directamente en la referencia en memoria
                            let keys = Object.keys(itemFounded);
                            keys.forEach(key => {
                                if (!key.startsWith('__') && key !== 'fechaEmision' && key !== 'id') {
                                    // @ts-ignore
                                    itemById[key] = itemFounded[key];
                                }
                            });

                            // 4. Actualizar el DataView con el ID real del grid
                            this.dataView.updateItem(gridItemId, itemById);

                            // 5. Refrescar el row detail visual (true = destruir y recrear con datos frescos)
                            if (rowDetailInstance) {
                                rowDetailInstance.collapseDetailView(itemById, true);
                                setTimeout(() => rowDetailInstance.expandDetailView(itemById), 50);
                            }
                            console.log('[Reporte NCND] ✅ DataView update OK. Grid ID:', gridItemId, 'Prefix now:', (itemById as any).prefix);
                        } else {
                            console.error('[Reporte NCND] ❌ Item not found by ID or comprobante+ruc. Comprobante:', itemFounded.comprobante, 'RUC:', itemFounded.ruc);
                        }
                    });
                    this.loadingService.hide()
                }, error => {
                    this.loadingService.hide()
                }, () => {
                    this.loadingService.hide()
                })
            }
        });
    }

    tooltipFormatter(row: number, cell: number, value: any, column: Column, dataContext: any, grid: SlickGrid) {
        const tooltipTitle = '';
        const effortDrivenHtml = Formatters.checkmarkMaterial(row, cell, dataContext.effortDriven, column, dataContext, grid) as HTMLElement;

        return value;

    }


    generarColumnas() {
        this.columnas = [

            {
                id: 'sociedad',
                name: 'Socied.',
                field: 'abbreviation',
                sortable: true,
                headerCssClass: "xl:w-15",
                minWidth: 70,
                maxWidth: 80,
            }, {
                id: 'rsocial',
                name: 'Razon Social',
                field: 'razonSocial',
                sortable: true,
                headerCssClass: "xl:w-64",
                minWidth: 200,
                formatter: (row: any, cell: any, value: any, columnDef: any, dataContext: any, grid: any) => {
                    const data = dataContext;
                    const rsocial = data.razonSocial || '';
                    return `<div class="flex flex-row align-top"><span class="spantexto" style="width:100%; text-align:left">${rsocial}</span></div>`;
                },
                cssClass: "sintop",
            }, {
                id: 'ruc',
                name: 'RUC',
                field: 'ruc',
                sortable: true,
                headerCssClass: "xl:w-20",
                minWidth: 75
            }, {
                id: 'tipo',
                name: 'Tipo',
                field: 'codComprobante',
                sortable: true,
                headerCssClass: "xl:w-16",
                minWidth: 40,
                maxWidth: 40,
                formatter: (row: any, cell: any, value: any, columnDef: any, dataContext: any, grid: any) => {

                    return dataContext.codComprobante || '';


                }
            }, {
                id: 'ncomprobante',
                name: 'Comp.',
                field: 'comprobante',
                sortable: true,
                headerCssClass: "xl:w-24",
                minWidth: 100,
                formatter: (row: any, cell: any, value: any, columnDef: any, dataContext: any, grid: any) => {
                    return dataContext.comprobante || '';


                },
            }, {
                id: 'esc',
                name: 'Esc',
                field: 'prefix',
                sortable: true,
                headerCssClass: "xl:w-15",
                minWidth: 25,
                maxWidth: 35,
                formatter: (row: any, cell: any, value: any, columnDef: any, dataContext: any, grid: any) => {
                    const data = dataContext;
                    if (!data.ruc && !data.razonSocial) return '';
                    return data.prefix || 'INC';
                }
            }, {
                id: 'fechacompro',
                name: 'F.Emisión',
                field: 'fechaEmision',
                sortable: true,
                headerCssClass: "xl:w-24",
                minWidth: 45,
                formatter: (row, cell, value, columnDef, dataContext) => {
                    const data = dataContext;
                    if (!data.fechaEmision) return '';
                    const m = moment(data.fechaEmision, ['DD/MM/YYYY', 'YYYY-MM-DD'], true);
                    return m.isValid() ? m.format('DD/MM/YYYY') : data.fechaEmision;
                }
            }, {
                id: 'Importe',
                name: 'Importe',
                field: 'importeSinIgv',
                sortable: true,
                headerCssClass: "xl:w-24",
                minWidth: 50,
                formatter: (row, cell, value, columnDef, dataContext) => {

                    try {

                        //call number:'1.2-3':'en-US' pipe
                        return new DecimalPipe('en-US').transform(value, '1.2-3');


                    } catch (e) {

                        return value;

                    }


                }
            },
            {
                id: 'fechacompro',
                name: 'Moneda',
                field: 'moneda',
                sortable: true,
                headerCssClass: "xl:w-24",
                minWidth: 45,
                formatter: (row, cell, value, columnDef, dataContext) => {

                    const data = dataContext;
                    return data.moneda
                }
            }
            ,

            {
                id: 'Docum',
                headerCssClass: "xl:w-15",
                minWidth: 30,
                name: 'DOC',
                field: 'statusRecepcion',
                disableTooltip: true,
                sortable: true,
                formatter: (row: any, cell: any, value: any, columnDef: any, dataContext: any, grid: any) => {


                    const data = dataContext;
                    if (!data.ruc && !data.razonSocial) return '';
                    if (data.statusRecepcion == "OK") {
                        return `<i class="fas fa-circle" style="color: ${colorEstado.ok.color};font-size:13px"></i>`;
                    } else {
                        return `<i class="fas fa-circle" style="color: ${colorEstado.error.color};font-size:13px"></i>`;
                    }
                }
            }, {
                id: 'sunat',
                headerCssClass: "xl:w-40",
                name: 'SUNAT',
                minWidth: 35,
                field: 'statusSunat',
                disableTooltip: true,
                sortable: true,
                formatter: (row: any, cell: any, value: any, columnDef: any, dataContext: any, grid: any) => {
                    const { statusSunat, ruc, razonSocial } = dataContext;
                    if (!ruc && !razonSocial) return '';
                    const ignorado = statusSunat == 'IGNORADO';
                    if (statusSunat == "OK") {

                        return `<i class="fas fa-circle" style="color: ${colorEstado.ok.color};font-size:13px"></i>`;
                    } else {


                        if (ignorado) {
                            return `<i class="fas fa-circle" style="color: white;font-size:13px"></i>`;
                        } else {
                            return `<i class="fas fa-circle" style="color: ${colorEstado.error.color};font-size:13px"></i>`;
                        }



                    }
                },
            },
            {
                id: 'estadosunat',
                name: '-',
                field: 'sunat',
                sortable: true,
                headerCssClass: "xl:w-24",
                minWidth: 30,
                formatter: (row, cell, value, columnDef, dataContext) => {

                    const data = dataContext;
                    return data.sunat
                }
            },
            {
                id: 'sap',
                headerCssClass: "xl:w-40",
                name: 'SAP',
                minWidth: 30,
                field: 'statusSap',
                disableTooltip: true,
                sortable: true,
                formatter: (row: any, cell: any, value: any, columnDef: any, dataContext: any, grid: any) => {
                    const { statusSap, ruc, razonSocial } = dataContext;
                    if (!ruc && !razonSocial) return '';
                    const ignorado = statusSap == 'IGNORADO';

                    const estadoFacturaExistOrIsEqualTwo = statusSap == "OK";
                    const {
                        background,
                        fontColor,
                        mensaje
                    } = {
                        background: estadoFacturaExistOrIsEqualTwo ? colorEstado.ok.color : ignorado ? 'TRANSPARENT' : colorEstado.error.color,
                        fontColor: estadoFacturaExistOrIsEqualTwo ? colorEstado.ok.fontColor : ignorado ? 'TRANSPARENT' : colorEstado.error.fontColor,
                        mensaje: estadoFacturaExistOrIsEqualTwo ? colorEstado.ok.mensaje : ignorado ? 'TRANSPARENT' : colorEstado.error.mensaje,
                    }

                    return `<i class="fas fa-circle" style="color: ${background};font-size:13px"></i>`;


                }
            }, {
                id: 'estado',
                name: 'Estado',
                headerCssClass: "xl:w-40",
                field: 'statusFinal',
                customTooltip: {
                    // 1- loading formatter
                    formatter: (row, cell, value, columnDef, dataContext, grid1) => {
                        return value;

                    }, // return empty so it won't show any pre-tooltip

                    asyncPostFormatter: this.tooltipFormatter.bind(this) as Formatter,
                },
                minWidth: 30,
                sortable: true,
                formatter: (row: any, cell: any, value: any, columnDef: any, dataContext: any, grid: any) => {


                    const data = dataContext;
                    if (!data.ruc && !data.razonSocial) return '';
                    if (data.statusFinal == "POR_CONTABILIZAR") {

                        return `<i class="fas fa-circle" style="color: ${colorEstado.porContabilizar.color};font-size:13px"></i>`
                    } else if (data.statusFinal == "CONTABILIZADO") {

                        return `<i class="fas fa-circle" style="color: ${colorEstado.contabilizado.color};font-size:13px"></i>`
                    } else if (data.statusFinal == "ERROR") {
                        return `<i class="fas fa-circle" style="color: ${colorEstado.error.color};font-size:13px"></i>`
                    } else if (data.statusFinal == "ANULADO") {
                        return `<div class="flex flex-row items-center w-full justify-center"><svg xmlns="http://www.w3.org/2000/svg" viewBox="34.805 -34.805 500 500" width="25" height="25">
  <path d="M 482.789 221.137 C 482.789 253.292 476.872 284.023 466.205 311.985 C 455.537 339.952 440.116 365.145 421.115 386.22 C 402.104 407.295 379.354 424.404 354.106 436.249 C 328.855 448.089 301.099 454.661 272.072 454.661 C 243.045 454.661 215.291 448.089 190.042 436.249 C 164.79 424.408 142.04 407.298 123.028 386.22 C 104.024 365.139 88.605 339.946 77.939 311.985 C 67.272 284.023 61.357 253.288 61.357 221.137 C 61.357 188.983 67.272 158.252 77.939 130.289 C 88.609 102.323 104.024 77.13 123.028 56.057 C 142.04 34.982 164.79 17.871 190.038 6.025 C 215.291 -5.814 243.045 -12.384 272.072 -12.384 C 301.099 -12.384 328.855 -5.814 354.102 6.025 C 379.354 17.871 402.104 34.982 421.115 56.057 C 440.119 77.136 455.541 102.329 466.205 130.289 C 476.872 158.252 482.789 188.987 482.789 221.137 Z M 418.082 59.075 C 399.333 38.286 377.123 21.518 352.452 9.951 C 327.784 -1.621 300.657 -7.989 272.072 -7.989 C 243.491 -7.989 216.36 -1.612 191.688 9.96 C 167.013 21.533 144.804 38.299 126.05 59.089 C 107.296 79.881 92.162 104.534 81.718 131.917 C 71.275 159.303 65.522 189.418 65.522 221.137 C 65.522 252.862 71.279 282.977 81.727 310.363 C 92.173 337.753 107.308 362.406 126.062 383.2 C 144.815 403.989 167.027 420.756 191.696 432.324 C 216.364 443.892 243.491 450.266 272.072 450.266 C 300.657 450.266 327.784 443.888 352.456 432.315 C 377.13 420.743 399.346 403.976 418.096 383.187 C 436.85 362.393 451.982 337.74 462.426 310.36 C 472.87 282.974 478.622 252.858 478.622 221.137 C 478.622 189.413 472.865 159.297 462.419 131.911 C 451.97 104.525 436.836 79.869 418.082 59.075 Z" style="fill: rgb(254, 0, 0);"/>
  <text style="fill: rgb(245, 2, 2); font-family: Arial, sans-serif; font-size: 23.8px; stroke-opacity: 0.22; stroke-width: 1.339px; white-space: pre;" transform="matrix(16.811239, 0, 0, 13.98359, -2418.769775, -1308.240112)" x="152.801" y="117.148">A</text>
</svg></div>`


                    } else if (data.statusFinal == 'PENDIENTE') {
                        return `<i class="fas fa-circle" style="color: RED;font-size:13px;border:solid 1px lightgrey;border-radius: 50%"></i>`
                    }
                    else if (data.statusFinal == 'POR_REVISAR') {
                        return `<i class="fas fa-circle" style="color: RED;font-size:13px;border:solid 1px lightgrey;border-radius: 50%"></i>`
                    } else {
                        return `<i class="fas fa-circle" style="color: ${colorEstado.por_revisar.color};font-size:13px"></i>`
                    }
                },
                onCellClick: (e, args) => {
                    let { statusFinal, codComprobante, tiponuevo, par } = args.dataContext;
                    if ((tiponuevo == "07" || tiponuevo == "08") && statusFinal != 'CONTABILIZADO' && statusFinal != 'PENDIENTE' && (codComprobante == "07" || codComprobante == "08")) {
                        let dynamicDialogRef = this.dialog.open(CambiarEstadoFinalComponent, {

                            data: args,
                            style: {
                                maxHeight: '100%',
                                background: 'white',
                                width: '800px'
                            },
                            showHeader: true,
                            closeOnEscape: true,
                            closable: true,
                            modal: true,
                            baseZIndex: 999999999999999,
                            dismissableMask: true,
                            rtl: true,
                        })
                        let newVar = this.dialog.dialogComponentRefMap.get(dynamicDialogRef);
                        // @ts-ignore
                        newVar.changeDetectorRef.detectChanges();
                    }


                }
            },
            {
                id: 'error',
                headerCssClass: "xl:w-40",
                name: '',

                field: 'mensaje',
                minWidth: 40,
                maxWidth: 65,
                sortable: true,
                disableTooltip: false,
                customTooltip: {
                    // 1- loading formatter
                    formatter: (row, cell, value, columnDef, dataContext, grid1) => {
                        let data = this.mensajes.filter(value1 => value1.codigo == value).map(b => b.mensaje);
                        if (data.length > 0) {
                            return value + " - " + data[0];
                        }
                        return value;

                    }, // return empty so it won't show any pre-tooltip

                    asyncPostFormatter: this.tooltipFormatter.bind(this) as Formatter,
                },


                formatter: (row: any, cell: any, value: any, columnDef: any, dataContext: any, grid: any) => {
                    const data = dataContext;
                    if (!data.mensaje) return '';
                    const stringdata = data.mensaje;
                    if (String(stringdata).includes("-")) {
                        return `<span class="" pTooltip="${stringdata.split("-")[1]}"=>${stringdata.split("-")[0]}</span>`
                    }
                    return `<span class="" pTooltip="${stringdata}"=>${stringdata}</span>`
                },
                onCellClick: (e, args) => {
                    const data = args.dataContext;


                }
            },
            {
                id: 'enviado',
                name: '@',
                headerCssClass: "text-center",
                field: 'enviado',
                minWidth: 23,
                disableTooltip: true,
                sortable: true,
                cssClass: "text-center",
                formatter: (row: any, cell: any, value: any, columnDef: any, dataContext: any, grid: any) => {
                    const item = dataContext;
                    if (item?.enviado == null) {
                        return `<span></span>`
                    } else if (item.enviado == 1 && item?.enviado != null) {

                        return `<span >
          <img src="assets/1_l.png" alt="" style="width: 20px;height: 15px">
            </span>`

                    } else if (item.enviado == 0 && item.enviado != null) {
                        return `<span >
                  <img src="assets/0_l.png" alt="" style="width: 20px;height: 15px">
                </span>
`;
                    } else {
                        return "";
                    }
                },
                onCellClick: (e, args) => {
                    this.modalEmail = !this.modalEmail;
                    if (this.modalEmail) {
                        this.analistaService.getCorreosLista(args.dataContext.comprobante, args.dataContext.ruc, args.dataContext.codComprobante, args.dataContext.id).subscribe(value => {
                            const cellPosition = getOffset(this.angularGrid.slickGrid.getCellNode(args.row, args.cell));
                            const tooltipElm = document.createElement('div');
                            const cajaboton = document.createElement('div');
                            const boton = document.createElement('button');
                            boton.addEventListener('click', (e) => {
                                const data = args.dataContext;
                                this.openModal(data.ruc, data.idEmail, data);
                            });
                            boton.className = " btn btn-info w-full"
                            boton.innerHTML = `<i " class="fas fa-paper-plane"></i>`;
                            boton.setAttribute("pTooltip", "Enviar");
                            cajaboton.appendChild(boton);
                            cajaboton.className = "w-1/6 flex flex-row justify-center items-center text-center";
                            tooltipElm.className = 'popup-datos-correo ' + args.dataContext.id + "cc";
                            tooltipElm.appendChild(cajaboton);
                            cajaboton.className = "w-64 flex flex-row justify-center items-center text-center";
                            document.body.appendChild(tooltipElm);
                            // @ts-ignore
                            tooltipElm.style.top = `${cellPosition.top - tooltipElm.clientHeight + 70}px`;
                            // @ts-ignore
                            tooltipElm.style.left = `${cellPosition.left - tooltipElm.offsetWidth}px`;
                            if (value.data.length > 0) {
                                const divgrande = document.createElement('div');

                                value.data.forEach((values: CorreosAnalistaModel) => {
                                    const htmlinner = document.createElement('div');
                                    htmlinner.className = "flex flex-col";


                                    htmlinner.innerHTML = `<div class="popup-datos-correo__body flex flex-row  w-full" style="font-size:11px !important;">
<div class="flex flex-row  w-1/2 first">
                          <p  ><a  class="popup-datos-correo__body__correo"   data-toggle="modal">${values.para.replaceAll("[", "").replaceAll("]", "").replaceAll("\"", "")}</a></p>
                          </div>
                          <div class="flex flex-row gap-x-1 w-1/2 first">
                          <p style="width:100% !important;">${values.fecha_envio}</p>
                          </div>

                            </div>`;

                                    htmlinner.addEventListener('click', (e) => {
                                        this.openModalDetalle(values.para, values.copia, values.body, values.asunto);
                                    });

                                    divgrande.appendChild(htmlinner);
                                })
                                tooltipElm.appendChild(cajaboton);
                                tooltipElm.appendChild(divgrande);
                                document.body.appendChild(tooltipElm);
                                // @ts-ignore
                                tooltipElm.style.top = `${cellPosition.top - tooltipElm.clientHeight + 70}px`;
                                // @ts-ignore
                                tooltipElm.style.left = `${cellPosition.left - tooltipElm.offsetWidth}px`;
                            }



                        })
                    } else {
                        const elements = document.getElementsByClassName("popup-datos-correo");
                        while (elements.length > 0) elements[0].remove();
                        this.modalEmail = false;

                    }


                }
            }, {
                id: 'enviar',
                name: 'Refer.',
                headerCssClass: "xl:w-6",
                field: 'referencia',
                minWidth: 70,
                sortable: true,
                formatter: (row: any, cell: any, value: any, columnDef: any, dataContext: any, grid: any) => {
                    return dataContext.referencia
                },
                onCellClick: (e: any, args: any) => {
                },
            }, {
                id: 'codigoNota',
                headerCssClass: "xl:w-40",
                name: 'Tipo NC/ND',

                field: 'codigoNota',
                minWidth: 80,
                maxWidth: 90,
                sortable: true,
                disableTooltip: false,
                customTooltip: {

                    // 1- loading formatter
                    formatter: (row, cell, value, columnDef, dataContext, grid1) => {

                        if (value != null) {
                            return dataContext.descripcionNota;
                        }
                        return "";



                    }, // return empty so it won't show any pre-tooltip

                    asyncPostFormatter: this.tooltipFormatter.bind(this) as Formatter,
                },
                formatter: (row: any, cell: any, value: any, columnDef: any, dataContext: any, grid: any) => {


                    const data = dataContext;
                    if (value == null) {
                        return "";
                    }
                    return `<span class="" >${data.codigoNota.replaceAll("ND", "").replaceAll("NC", "")}</span>`



                },
                onCellClick: (e, args) => {
                    const data = args.dataContext;


                }
            },

        ];
    }

    generarConfig() {
        this.gridConfig = {
            enableAutoResize: true,
            enableAutoSizeColumns: true,
            enableColumnReorder: false,
            enableSorting: true,
            gridHeight: 800,
            gridWidth: "100%",
            enableExcelExport: true,
            enableMouseWheelScrollHandler: true, // @ts-ignore
            externalResources: [new SlickCustomTooltip(), this.excelExportService],
            customTooltip: {
                formatter: this.tooltipFormatter.bind(this) as Formatter,
                usabilityOverride: (args) => (args.cell !== 0 && args?.column?.id !== 'action'), // don't show on first/last columns
                // hideArrow: true, // defaults to False
            },
            forceSyncScrolling: true, // @ts-ignore
            /*  registerExternalResources: [new ExcelExportService()],
              excelExportOptions: {
                exportWithFormatter: true,
                sanitizeDataExport: true,

              },*/
            gridMenu: {
                hideExportExcelCommand: true,

                commandItems: []
            },


            datasetIdPropertyName: "id",
            syncColumnCellResize: true,

            enableAutoTooltip: true,

            enableRowDetailView: true,

            contextMenu: {
                commandItems: [{
                    title: "Validar Comprobante",
                    command: "validar",
                    positionOrder: 0,
                    action: (event, callbackArgs) => {

                        let dataContext = callbackArgs.dataContext;
                        let ruc1 = dataContext.ruc;
                        let numFact = dataContext.NumFact;

                        /*  this.analistaDetalles.validarDocumento(ruc1, numFact).subscribe(value => {

                            this.analistaService.cargarDetalleSimple(ruc1, numFact).subscribe(value1 => {

                              let keys = Object.keys(dataContext);
                              keys.forEach(value2 => {
                                if (!value2.startsWith("__") && value2 != "fecha_emision") {

                                  dataContext[value2] = value1[value2]
                                }


                              })

                              this.dataView.updateItem(dataContext.id, dataContext);
                            })


                          })*/


                    },
                    iconCssClass: "fas fa-cog"

                }

                ]
            },

            rowDetailView: {
                useSimpleViewportCalc: false,
                process: item => this.simulateServerAsyncCall(item),
                panelRows: 15,
                parent: this,
                cssClass: 'row-detail-toggle',
                collapsedClass: 'fas fa-plus-circle',
                expandedClass: 'fas fa-minus-circle',
                preloadComponent: ContainerLoaderComponent,
                viewComponent: AnalistaDetalleComponent,

                onBeforeRowDetailToggle: (e: any, args: any) => {
                    console.log('Toggling row detail:', args.item);
                    if (args.item.__collapsed) {
                        this.loadingService.show();
                    } else {
                        this.loadingService.hide();
                    }
                },
                singleRowExpand: false
            },
            forceFitColumns: true,


        };
    }


    simulateServerAsyncCall(item: any) {
        return this.analistaService.getDetalleAnalista(
            item.comprobante,
            item.ruc,
            item.codComprobante,
            item.id,
            item
        ).toPromise().finally(() => {
            this.loadingService.hide();
        });
    }


    angularGridReady(angularGrid: any) {
        this.angularGrid = angularGrid.detail || angularGrid;
        this.dataView = this.angularGrid.dataView;
        this.grid = this.angularGrid.slickGrid as SlickGrid;
        this.gridService = this.angularGrid.gridService;
    }
    openModalDetalle(para: string, copia: string, body: string, asunto: string) {
        let dynamicDialogRef = this.dialog.open(DetalleCorreoComponent, {

            data: {
                para: para,
                copia: copia,
                body: body,
                asunto: asunto
            },
            style: {
                maxHeight: '100%',
                background: 'white',
                width: '800px'
            },
            showHeader: true,
            closeOnEscape: true,
            closable: true,
            modal: true,
            baseZIndex: 999999999999999,
            dismissableMask: true,
            rtl: true,
        })
        let newVar = this.dialog.dialogComponentRefMap.get(dynamicDialogRef);
        // @ts-ignore
        newVar.changeDetectorRef.detectChanges();
    }

    openModal(ruc: any, idEmail: any, dataContext: any) {


        this.analistaService.getCorreoByRuc(ruc).subscribe(value => {

            if (value.success) {
                let data = value?.data;

                let dynamicDialogRef = this.dialog.open(EnviarCorreoComponent, {

                    data: {
                        data: data,
                        idcorreo: idEmail,
                        dataContext: dataContext
                    },
                    style: {
                        maxHeight: '100%',
                        background: 'white',
                        width: '800px'
                    },
                    showHeader: true,
                    closeOnEscape: true,
                    closable: true,
                    modal: true,
                    baseZIndex: 999999999999999,
                    dismissableMask: true,
                    rtl: true,
                });

                let newVar = this.dialog.dialogComponentRefMap.get(dynamicDialogRef);
                // @ts-ignore
                newVar.changeDetectorRef.detectChanges();
            }

        })

        /*this.correoService.consultarCorreo(ruc).subscribe(value => {

            if (value.success) {

                let data = value?.data;

                let dynamicDialogRef = this.dialog.open(EnviarCorreoComponent, {

                    data: {
                        data: [],
                        idcorreo: idEmail,
                        dataContext: dataContext
                    },
                    style: {
                        maxHeight: '100%',
                        background: 'white',
                        width: '800px'
                    },
                    showHeader: true,
                    closeOnEscape: true,
                    closable: true,
                    modal: true,
                    baseZIndex: 999999999999999,
                    dismissableMask: true,
                    rtl: true,
                });


                let newVar = this.dialog.dialogComponentRefMap.get(dynamicDialogRef);
                // @ts-ignore
                newVar.changeDetectorRef.detectChanges();

                dynamicDialogRef.onClose.subscribe((value:any) => {
                    let newVar = this.dialog.dialogComponentRefMap.get(dynamicDialogRef);

                    const elements = document.getElementsByClassName("popup-datos-correo");
                    while (elements.length > 0) elements[0].remove();
                    this.modalEmail = false;

                    // @ts-ignore
                    newVar.changeDetectorRef.detectChanges();


                    if (value == 1) {

                        /!*let ruc1 = dataContext.ruc;
                        let numFact = dataContext.NumFact;
                        this.analistaService.cargarDetalleSimple(ruc1, numFact).subscribe((value1:any) => {

                            let keys = Object.keys(dataContext);
                            keys.forEach(value2 => {
                                if (!value2.startsWith("__") && value2 != "fecha_emision" && value2 != "id") {

                                    dataContext[value2] = value1[value2]
                                }


                            })

                            dataContext.enviado = 1;

                            this.dataView.updateItem(dataContext.id, dataContext);


                            // @ts-ignore
                            newVar.changeDetectorRef.detectChanges();
                        })*!/

                    }

                })


            } else {
                let dynamicDialogRef = this.dialog.open(EnviarCorreoComponent, {

                    data: {
                        data: "",
                        idcorreo: idEmail,
                        dataContext: dataContext
                    },
                    style: {
                        maxHeight: '100%',
                        background: 'white',
                        width: '800px'
                    },
                    showHeader: true,
                    closeOnEscape: true,
                    closable: true,
                    modal: true,
                    baseZIndex: 999999999999999,
                    dismissableMask: true,
                    rtl: true,
                });

                let newVar = this.dialog.dialogComponentRefMap.get(dynamicDialogRef);
                // @ts-ignore
                newVar.changeDetectorRef.detectChanges();

                dynamicDialogRef.onClose.subscribe(value => {


                    if (value == 1) {
                       /!* let ruc1 = dataContext.ruc;
                        let numFact = dataContext.NumFact;
                        this.analistaService.cargarDetalleSimple(ruc1, numFact).subscribe(value1 => {

                            let keys = Object.keys(dataContext);
                            keys.forEach(value2 => {
                                if (!value2.startsWith("__") && value2 != "fecha_emision" && value2 != "id") {

                                    dataContext[value2] = value1[value2]
                                }


                            })
                            dataContext.enviado = 1;

                            this.dataView.updateItem(dataContext.id, dataContext);
                            // @ts-ignore
                            newVar.changeDetectorRef.detectChanges();
                        })*!/
                    }


                })
            }


        })*/
    }
}
