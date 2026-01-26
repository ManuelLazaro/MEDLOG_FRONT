import {
  AfterViewChecked,
  AfterViewInit,
  Component,
  ElementRef,
  OnInit,
  ViewChild,
  ViewEncapsulation
} from '@angular/core';
import {
  FilterModel
} from "@root/registrocpe/modules/analista/components/filtros-analista/filtros-analista.component";
import {
  PropertiesTituloPagina
} from "@root/registrocpe/shared/components/titulo-pagina/titulo-pagina.component";
import {
  FormGroup
} from "@angular/forms";
import {
  AngularGridInstance,
  Column,
  Formatter,
  Formatters,
  getOffset,
  GridOption,
  GridService,
  SlickDataView,
  SlickGrid,
} from "angular-slickgrid";
import {
  ActivatedRoute
} from "@angular/router";
import {
  DialogService
} from "primeng/dynamicdialog";
import {
  LoadingService
} from "@root/main/shared/services/loading/loading.service";
import {
  ConfirmationService
} from "primeng/api";
import {
  AnalistaSunatService
} from "@root/registrocpe/modules/analista-factoring/services/analista-sunat.service";
import moment
  from "moment-timezone";
import {
  AnalistaDetalleSunatComponent
} from "@root/registrocpe/modules/analista-factoring/components/analista-detalle-sunat/analista-detalle-sunat.component";
import {
  ContainerLoaderComponent
} from "@root/registrocpe/modules/analista/shared/components/container-loader/container-loader.component";
import {
  ModalEnvioArchivosComponent
} from "@root/registrocpe/modules/analista-factoring/components/modal-envio-archivos/modal-envio-archivos.component";
import {
  CorreosAnalistaModel
} from "@root/registrocpe/modules/analista/models/CorreosAnalistaModel";
import {
  SlickCustomTooltip
} from "@slickgrid-universal/custom-tooltip-plugin";

@Component({
    selector: 'app-analista-sunat',
    standalone: false,
    encapsulation: ViewEncapsulation.None,
    templateUrl: './analista-sunat.component.html',
    styleUrl: './analista-sunat.component.scss'
})
export class AnalistaSunatComponent implements OnInit, AfterViewInit, AfterViewChecked {


    filterList: FilterModel[] = [];

    modalEmail: boolean = false

    titulo: PropertiesTituloPagina = {
        titulo: "Factoring Sunat",
        e: "e"
    }
    ok = {
        mensaje: "Ok",
        color: "#7ace4c",
        fontColor: "white",
        subtext: ""
    }
    error = {
        mensaje: "Error",
        color: "red",
        fontColor: "white",
        subtext: ""
    }


    datadetalle: any;


    data: any[] = []
    temp: any[] = [];
    active: boolean = true;
    ssc: string = "";
    sociedades: any[] = [];
    mensajes: any[] = [];
    escenarios: any[] = [];
    today: any;
    ini: any;
    ruc: string = ""


    totalRows = 0;


    grupo!: FormGroup;
    gridOptions1!: GridOption;
    columnDefinitions1: Column[] = [];

    angularGrid!: AngularGridInstance;
    grid!: SlickGrid;
    gridService!: GridService;
    dataView!: SlickDataView;
    mensajetable: any = "Mostrando registros del 0 al 0 de un total de  0 Registros";


    estadoconf: any[] = ["1", "2"];
    @ViewChild("ss") ss!: ElementRef;
    @ViewChild("fd") fd!: ElementRef;
    @ViewChild("fi") fi!: ElementRef;
    pop: boolean = false;

    tipodata: string = "01";
    displayBasic2: any = false;
    displayBasic4: any = false;
    idselected: any = 0;
    displayBasic3: boolean = false;

    constructor(private route: ActivatedRoute, private dialog: DialogService, private loading: LoadingService, private analistaDetalles: AnalistaSunatService, private confirm: ConfirmationService) {

        const routeParams = this.route.snapshot.paramMap;
        const productIdFromRoute = String(routeParams.get('tipo'));

        // Find the product that correspond with the id provided in route.
        this.tipodata = productIdFromRoute

        const newname = this.tipodata == '01' ? "FACTURAS" : "RHE";

        /*this.titulo.titulo+=` ${newname}`*/

    }

    ngAfterViewChecked(): void {
    }

    ngAfterViewInit(): void {


    }

    resetFilters() {
        if (this.filterList.length > 0) {
            let temp: any[] = [];

            this.filterList.forEach((valued, index) => {
                if (index == 0) {
                    this.data = this.temp;
                }
                let temp2 = this.data.filter(value => {
                    // @ts-ignore
                    return String(value[valued.field]).toLowerCase().includes(String(valued.value).toLowerCase());
                })

                temp = temp.concat(temp2);
            });

            this.data = temp;
        }
    }

    filterGlobal($event: any, contains: string, typedata: string, field: string) {
        this.pop = false;
        const elements = document.getElementsByClassName("popup-datos-correo");
        while (elements.length > 0) elements[0].remove();
        /*const rowDetailInstance = this.angularGrid.extensionService.getSlickgridAddonInstance(ExtensionName.rowDetailView);
        rowDetailInstance.collapseAll();*/

        // @ts-ignore
        let data;
        try {
            data = ($event.target as HTMLInputElement).value;
        } catch (e) {
            console.log(e);
            data = $event.value;
        }
        console.log(data)

        if (data.trim().length == 0) {
            this.filterList = this.filterList.filter(value => {
                return value.field != field;
            })
            const llrepeat = this.filterList.filter(value => {
                return value.field == field
            })
            if (llrepeat.length > 0) {
                this.filterList = this.filterList.filter(value => {
                    return value.field != field
                });
            }
            const filterNew: FilterModel = {
                value: data,
                field: field
            };
            if (this.filterList.length == 0) {
                this.data = this.temp;
            }
            this.filterList.forEach((valued, index) => {
                if (index == 0) {
                    this.data = this.temp;
                }
                const temp = this.data.filter(value => {
                    if (value[field] != null) {
                        // @ts-ignore
                        let b = String(value[valued.field]).toLowerCase().includes(String(valued.value).toLowerCase())
                        return b;
                    } else {
                        return false;
                    }
                })
                this.data = temp;
            })
        } else {
            const llrepeat = this.filterList.filter(value => {
                return value.field == field
            })
            if (llrepeat.length > 0) {
                this.filterList = this.filterList.filter(value => {
                    return value.field != field
                });
            }
            const filterNew: FilterModel = {
                value: data,
                field: field
            };
            this.filterList.push(filterNew);
            this.filterList.forEach((valued, index) => {
                if (index == 0) {
                    this.data = this.temp;
                }
                const temp = this.data.filter(value => {
                    if (value[field] != null) {
                        // @ts-ignore
                        let b = String(value[valued.field]).toLowerCase().includes(String(valued.value).toLowerCase())
                        return b;
                    } else {
                        return false;
                    }
                })
                this.data = temp;

            })
        }


        if (this.filterList.length == 0) {
            this.mensajetable = `Mostrando registros del 1 al ${this.data.length} de un total de  ${this.data.length} Registros`
        } else {
            this.mensajetable = `Mostrando registros del 1 al ${this.data.length} de un total de  ${this.data.length} registros (filtrado de un total de ${this.totalRows})`
        }


        $event.value = ''

    }

    cargarData(a: string = '', s: string = '', b: string = '', c: string = '') {


        this.loading.show();

        this.analistaDetalles.cargarFactoringData(this.tipodata).subscribe((value: any[]) => {


            this.mensajes = [...new Set(value.filter(cc => cc.error_code != null).map(cc=>cc.error_code))].map(cc => {

              return {
                codigo: cc.split("-")[0],
                mensaje: cc.split("-")[1]
              }

            }).filter(bb=>String(bb.codigo).trim().length>0)


            this.active = false;

            let datamap = value

            this.temp = [...datamap];
            this.data = datamap;
            this.totalRows = this.data.length;
            this.mensajetable = `Mostrando registros del 1 al ${this.data.length} de un total de  ${this.data.length} Registros`
            this.resetFilters();

            this.sociedades = [...new Set(this.data.map((b: any) => {

                return b.nombre;
            }))]

            if (this.filterList.length == 0) {
                this.mensajetable = `Mostrando registros del 1 al ${this.data.length} de un total de  ${this.data.length} Registros`
            } else {
                this.mensajetable = `Mostrando registros del 1 al ${this.data.length} de un total de  ${this.data.length} registros (filtrado de un total de ${this.totalRows})`
            }

            this.loading.hide();
        }, error1 => {
            this.loading.hide();
        })
    }

    ngOnInit(): void {

        localStorage.setItem("recarga", "0");
        this.cargarData();

        this.columnDefinitions1 = [{
            "id": "nombre",
            "name": "Soc",
            "field": "nombre",
            "sortable": true,
            "headerCssClass": "xl:w-20",
            "minWidth": 60,
            "maxWidth": 60,
            toolTip: "Sociedad",
        }, {
            "id": "ruc",
            "name": "RUC",
            "field": "ruc",
            "sortable": true,
            "headerCssClass": "xl:w-20",
            "minWidth": 100,
            "maxWidth": 120,
            toolTip: "RUC",
        }, /*      {
        "id": "soc",
        "name": "Razon Social",
        "field": "soc",
        "sortable": true,
        "headerCssClass": "xl:w-20 text-left",
        "minWidth": 150,


      },*/

            {
                "id": "cod_cpe",
                "name": "Tipo",
                "field": "cod_cpe",
                "sortable": true,
                "headerCssClass": "xl:w-20",
                "minWidth": 30,
                "maxWidth": 70,
                toolTip: "Código del tipo de comprobante"
            }, {
                "id": "serie",
                "name": "Comprobante",
                "field": "comprobante",
                "sortable": true,
                "headerCssClass": "xl:w-15",
                "minWidth": 110,
                "maxWidth": 200,
                toolTip: "Comprobante",
            }


            , {
                "id": "cuotas",
                "name": "Cuotas",
                "field": "cuotas",
                "sortable": true,
                "headerCssClass": "xl:w-10",
                type: "string",
                disableTooltip:true,
                "minWidth": 30,
                "maxWidth": 120,
                toolTip: "Cuota",
                formatter: (row, cell, value, columnDef, dataContext, grid1) => {


                    const {cuotas} = dataContext;
                    if (cuotas == null) {
                        return `<span>0</span>`;
                    }
                    if (cuotas == undefined) {
                        return `<span>0</span>`;
                    }

                    const count = JSON.parse(cuotas);
                    return `<span>${count.length}</span>`;

                }
            }, {
                "id": "fecha_emision",
                "name": "F. Emisión",
                "field": "fecha_emision",
                "sortable": true,
                "headerCssClass": "xl:w-20",
                "minWidth": 100,
                "maxWidth": 130,
                toolTip: "Fecha de Emisión",
                formatter: (row, cell, value, columnDef, dataContext, grid1) => {

                    const data = dataContext;
                    return moment(data.fecha_emision, 'YYYY-MM-DDTHH:mm:ss.SSS').format('DD/MM/YYYY');
                }
            }, {
                "id": "fecha_plazo_pago",
                "name": "Plazo de Pago",
                "field": "fecha_plazo_pago",
                "sortable": true,
                "headerCssClass": "xl:w-20",
                "minWidth": 100,
                "maxWidth": 130,
                toolTip: "Fecha Plazo de Pago",
                formatter: (row, cell, value, columnDef, dataContext, grid1) => {

                    const data = dataContext;
                    return moment(data.fecha_plazo_pago, 'YYYY-MM-DDTHH:mm:ss.SSS').format('DD/MM/YYYY');
                }
            }, {
                "id": "fecha_puesta_disposicion",
                "name": "P.Disposición",
                "field": "fecha_puesta_disposicion",
                "sortable": true,
                "headerCssClass": "xl:w-30",
                "minWidth": 110,
                "maxWidth": 170,
                toolTip: "Fecha Puesta a Disposición",
                formatter: (row, cell, value, columnDef, dataContext, grid1) => {

                    const data = dataContext;
                    try {
                        return moment(data.fecha_puesta_disposicion, 'YYYY-MM-DDTHH:mm:ss.SSS').format('DD/MM/YYYY');
                    } catch (e) {
                        return '';
                    }
                }

            }, {
                "id": "estado_comprobante",
                "name": "Diferencia de Plazo",
                "field": "estado_comprobante",
                "sortable": true,
                "headerCssClass": "xl:w-20",
                "minWidth": 70,
                "maxWidth": 120,
                toolTip: "Diferencia",
                formatter: (row, cell, value, columnDef, dataContext) => {

                    let {
                        fecha_puesta_disposicion,
                        fecha_emision
                    } = dataContext;

                    const diferenciasDias = moment(new Date()).diff(moment(fecha_puesta_disposicion), 'days')


                    let valor =String(Math.abs(diferenciasDias));

                    return valor;
                }
            }, {
                "id": "codigo_moneda",
                "name": "Moneda",
                "field": "codigo_moneda",
                "sortable": true,
                "headerCssClass": "xl:w-20",
                "minWidth": 60,
                "maxWidth": 70,
                toolTip: "Moneda",
            },{
                "id": "monto_importe_total_factura",
                "name": "Total",
                "field": "monto_importe_total_factura",
                "sortable": true,
                "headerCssClass": "xl:w-30",
                "minWidth": 90,
                "maxWidth": 150,
                toolTip: "Monto del importe total",
                formatter:(row, cell, value, columnDef, dataContext) => {
                    return `<div style="width:100%"><div class="text-right">${Number(value).toFixed(2)}</div></div>`;
                }
            }, {
                "id": "monto_pago_pendiente",
                "name": "Neto",
                "field": "monto_pago_pendiente",
                "sortable": true,
                "headerCssClass": "xl:w-30",
                "minWidth": 110,
                "maxWidth": 150,
                toolTip: "Monto neto pendiente de pago",
                formatter:(row, cell, value, columnDef, dataContext) => {


                    return `<div style="width:100%"><div class="text-right">${Number(value).toFixed(2)}</div></div>`;

                }
            }, {
                "id": "estado_comprobante",
                "name": "Estado Comprobante",
                "field": "estado_comprobante",
                "sortable": true,
                "headerCssClass": "xl:w-20",
                "minWidth": 80,
                "maxWidth": 110
            }, {
                "id": "validacion_sunat_sap",
                "name": "Val.Prov",
                "field": "validacion_sunat_sap",
                "sortable": true,
                "headerCssClass": "xl:w-30",
                toolTip: "Validación Proveedor",
                "minWidth": 60,

                formatter: (row: any, cell: any, value: any, columnDef: any, dataContext: any, grid: any) => {

                    try {
                        const {validacion_sunat_sap} = dataContext;

                        if (validacion_sunat_sap == 'PENDIENTE') {
                            return `<i class="fas fa-circle" style="color:#FFDAB9;font-size:13px;"></i>`;
                        }


                        const {
                            background,
                            fontColor,
                            mensaje
                        } = {
                            background: validacion_sunat_sap.trim() == 'OK' ? this.ok.color : this.error.color,
                            fontColor: validacion_sunat_sap.trim() == 'OK' ? this.ok.fontColor : this.error.fontColor,
                            mensaje: validacion_sunat_sap.trim() == 'OK' ? this.ok.mensaje : this.error.mensaje,
                        }
                        return `<i class="fas fa-circle" style="color: ${background};font-size:13px"></i>`;
                    } catch (e) {
                        console.log(e)
                        return `<i class="fas fa-circle" style="color:"white";font-size:13px"></i>`;
                    }


                }
            }, {
                "id": "validacion_oc",
                "name": "Val. O/C",
                "field": "validacion_oc",
                "sortable": true,
                "headerCssClass": "xl:w-30",
                "minWidth": 60,
                toolTip: "Validación Orden de Compra",

                formatter: (row: any, cell: any, value: any, columnDef: any, dataContext: any, grid: any) => {

                    try {
                        const {validacion_oc} = dataContext;

                        if (validacion_oc == 'PENDIENTE') {
                            return `<i class="fas fa-circle" style="color:#FFDAB9;font-size:13px;"></i>`;
                        }
                        const {
                            background,
                            fontColor,
                            mensaje
                        } = {
                            background: validacion_oc.trim() == 'OK' ? this.ok.color : this.error.color,
                            fontColor: validacion_oc.trim() == 'OK' ? this.ok.fontColor : this.error.fontColor,
                            mensaje: validacion_oc.trim() == 'OK' ? this.ok.mensaje : this.error.mensaje,
                        }
                        return `<i class="fas fa-circle" style="color: ${background};font-size:13px"></i>`;
                    } catch (e) {
                        console.log(e)
                        return `<i class="fas fa-circle" style="color: "white";font-size:13px"></i>`;
                    }


                }
            }, {
                "id": "disconformidad1",
                "name": "C/D",
                "field": "disconformidad",
                "sortable": true,
                "headerCssClass": "xl:w-30",
                "minWidth": 40,
                "maxWidth": 40,
                toolTip:"Conformidad/Disconformidad",
                customTooltip: {
                    formatter: (row, cell, value, columnDef, dataContext, grid1) => {

                       return "";

                    }, // return empty so it won't show any pre-tooltip
                    asyncPostFormatter: this.tooltipFormatter.bind(this) as Formatter,
                },
                formatter: (row, cell, value, columnDef, dataContext, grid1) => {
                    const {id} = dataContext;
                    const {disconformidad} = dataContext;
                    const {disconf} = dataContext;
                    const {conformidad} = dataContext;

                    if (conformidad == 'X') {

                        return `<div  class="w-full h-full cursor-pointer"><svg style="width:20px;height: 20px;fill:green" clip-rule="evenodd" fill-rule="evenodd" stroke-linejoin="round" stroke-miterlimit="2" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="m11.998 2.005c5.517 0 9.997 4.48 9.997 9.997 0 5.518-4.48 9.998-9.997 9.998-5.518 0-9.998-4.48-9.998-9.998 0-5.517 4.48-9.997 9.998-9.997zm0 1.5c-4.69 0-8.498 3.807-8.498 8.497s3.808 8.498 8.498 8.498 8.497-3.808 8.497-8.498-3.807-8.497-8.497-8.497zm-5.049 8.886 3.851 3.43c.142.128.321.19.499.19.202 0 .405-.081.552-.242l5.953-6.509c.131-.143.196-.323.196-.502 0-.41-.331-.747-.748-.747-.204 0-.405.082-.554.243l-5.453 5.962-3.298-2.938c-.144-.127-.321-.19-.499-.19-.415 0-.748.335-.748.746 0 .205.084.409.249.557z" fill-rule="nonzero"/></svg></div>`
                    }
                    if (disconf == 'X') {
                        return `<div  class="w-full h-full cursor-pointer"><svg style="width:20px;height: 20px;fill: red" clip-rule="evenodd" fill-rule="evenodd" stroke-linejoin="round" stroke-miterlimit="2" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="m2.179 10.201c.055-.298.393-.734.934-.59.377.102.612.476.543.86-.077.529-.141.853-.141 1.529 0 4.47 3.601 8.495 8.502 8.495 2.173 0 4.241-.84 5.792-2.284l-1.251-.341c-.399-.107-.636-.519-.53-.919.108-.4.52-.637.919-.53l3.225.864c.399.108.637.519.53.919l-.875 3.241c-.107.399-.519.636-.919.53-.399-.107-.638-.518-.53-.918l.477-1.77c-1.829 1.711-4.27 2.708-6.838 2.708-5.849 0-9.968-4.8-10.002-9.93-.003-.473.027-1.119.164-1.864zm9.839 6.293c-.552 0-1-.449-1-1 0-.552.448-1 1-1s1 .448 1 1c0 .551-.448 1-1 1zm9.833-2.693c-.054.298-.392.734-.933.59-.378-.102-.614-.476-.543-.86.068-.48.139-.848.139-1.53 0-4.479-3.609-8.495-8.5-8.495-2.173 0-4.241.841-5.794 2.285l1.251.341c.4.107.638.518.531.918-.108.4-.519.637-.919.53l-3.225-.864c-.4-.107-.637-.518-.53-.918l.875-3.241c.107-.4.518-.638.918-.531.4.108.638.518.531.919l-.478 1.769c1.83-1.711 4.272-2.708 6.839-2.708 5.865 0 10.002 4.83 10.002 9.995 0 .724-.081 1.356-.164 1.8zm-9.836-.307c.414 0 .75-.337.75-.75v-4.992c0-.414-.336-.75-.75-.75s-.75.336-.75.75v4.992c0 .413.336.75.75.75z" fill-rule="nonzero"/></svg></div>`
                    }
                    if (disconformidad == null || disconformidad == undefined) {
                        return '';
                    }
                    return '';
                },
                onCellClick: (e, args) => {
                    let dataContext = args.dataContext
                    const {disconformidad} = dataContext;
                    const {disconf} = dataContext;
                    const {conformidad} = dataContext;
                    this.analistaDetalles.cargarDetalleFactoring(args.dataContext.id).subscribe(value => {
                        this.datadetalle = value.data
                        if (disconf == 'X') {
                            this.displayBasic2 = true;
                        }
                        if (conformidad == 'X') {
                            this.displayBasic4 = true;
                        }

                    })

                }
            }, {
                "id": "estado_comprobante",
                "name": "",
                "field": "error_code",
                "sortable": true,
                "headerCssClass": "xl:w-20",
                "minWidth": 50,
                "maxWidth": 70,
                disableTooltip: false,
                formatter: (row, cell, value, columnDef, dataContext) => {

                    const {error_code} = dataContext;

                    if (error_code != null) {
                        return String(error_code).split("-")[0];
                    }
                    return "";


                },
                customTooltip: {
                    // 1- loading formatter
                    formatter: (row, cell, value, columnDef, dataContext, grid1) => {
                        const {error_code} = dataContext;

                        if (error_code != null) {
                            return String(error_code).split("-")[1];
                        }
                        return "";

                    }, // return empty so it won't show any pre-tooltip

                    asyncPostFormatter: this.tooltipFormatter.bind(this) as Formatter,
                },
            }]
        this.gridOptions1 = {
            enableAutoResize: true,
            enableAutoSizeColumns: true,
            enableColumnReorder: false,
            enableSorting: true,
            gridHeight: 800,
            gridWidth: "100%",
            enableMouseWheelScrollHandler: true,
            datasetIdPropertyName: "id",
            syncColumnCellResize: true,
            enableAutoTooltip: true,
            externalResources: [new SlickCustomTooltip()],
            customTooltip: {
                formatter: this.tooltipFormatter.bind(this) as Formatter,
                usabilityOverride: (args) => (args.cell !== 0 && args?.column?.id !== 'action'),
            },
            enableRowDetailView: true,
            rowDetailView: {
                useSimpleViewportCalc: true,
                process: item => this.simulateServerAsyncCall(item),
                panelRows: 20,

                preloadComponent: ContainerLoaderComponent,
                parent: this,
                expandableOverride:(row, dataContext, grid1) => {


                    
                    return dataContext.contabilizado==0;

                },
                viewComponent: AnalistaDetalleSunatComponent,
                singleRowExpand: false
            },
            forceFitColumns: true,
        };
    }

    tooltipFormatter(row: number, cell: number, value: any, column: Column, dataContext: any, grid: SlickGrid) {
        const tooltipTitle = '';
        const effortDrivenHtml = Formatters.checkmarkMaterial(row, cell, dataContext.effortDriven, column, dataContext, grid) as HTMLElement;
        return value;
    }

    simulateServerAsyncCall(item: any) {
        return this.analistaDetalles.getDetallesNuevoFactoring(item.comprobante, item.ruc, item.cod_cpe, item).toPromise()
    }

    disconformidad() {
        this.displayBasic3 = false;
        this.displayBasic2 = false;
        let dynamicDialogRef = this.dialog.open(ModalEnvioArchivosComponent, {
            style: {
                maxHeight: '100%',
                background: 'white',
                width: '500px',
                padding: '0 !important',
                borderRadius: '50px !important',
                border: 'solid 1px #7F7F7F',
            },

            data: {
                id: this.idselected
            },
            showHeader: false,
            closeOnEscape: true,
            closable: true,
            modal: true,

            baseZIndex: 9999999,
            dismissableMask: true,
            rtl: true,
        });
        dynamicDialogRef.onClose.subscribe(value => {
            this.cargarData();
        })

    }

    conformidad() {
        this.displayBasic2 = false;
        this.confirm.confirm({
            message: '¿Esta seguro que desea enviar conformidad a este comprobante?',
            accept: () => {
                this.loading.show()
                this.analistaDetalles.conformidad(this.idselected).subscribe(value => {

                    /*alert('Conformidad enviada a SUNAT con exito');*/
                    this.cargarData()
                    this.loading.hide();
                })


            }
        });
    }

    angularGridReady(angularGrid: any) {
        this.angularGrid = angularGrid.detail;
        this.dataView = angularGrid.detail.dataView;
        this.grid = angularGrid.detail.slickGrid as SlickGrid;
        this.gridService = angularGrid.detail.gridService;
    }

    descargarAdjunto() {


        const byteCharacters = atob(this.datadetalle.file);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);

// Crear Blob
        const blob = new Blob([byteArray], { type: 'application/pdf' });


// Crear URL de Objeto
        const blobUrl = URL.createObjectURL(blob);

        window.open(blobUrl, '_blank');

        // Liberar URL de Objeto (importante para evitar memory leaks)
        setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);


    }

    getFileSizeFromBase64(base64String: string) {
        const base64WithoutPrefix = base64String;
        const fileSizeInBytes = (base64WithoutPrefix.length * 3) / 4 - (base64WithoutPrefix.indexOf('=') > 0 ? 2 : 0);
        // Calculate the size in kilobytes (1 kilobyte = 1024 bytes)
        const fileSizeInKB = fileSizeInBytes / 1024;
        return fileSizeInKB.toFixed(2) + " KB";
    }
}
