import {
    Component,
    Input,
    signal,
    WritableSignal
} from '@angular/core';
import {
    FormsModule
} from "@angular/forms";
import {
    DecimalPipe,
    JsonPipe,
    NgClass,
    NgIf
} from "@angular/common";
import {
    AnalistaModel,
    EmpresasAnalistaModel
} from "@root/registrocpe/modules/analista/models/AnalistaModel";
import moment
    from "moment-timezone";
import {
    FilterModel
} from "@root/registrocpe/modules/analista/components/filtros-analista/filtros-analista.component";

@Component({
    selector: 'app-filtros-analista-ncnd',
    standalone: true,
    imports: [NgClass, FormsModule, JsonPipe, NgIf, DecimalPipe],
    templateUrl: './filtros-analista-ncnd.component.html',
    styleUrl: './filtros-analista-ncnd.component.scss'
})
export class FiltrosAnalistaNcndComponent {
    rucActive: boolean = false;
    ini: any = '';
    today: any = '';
    ssc: string = "";
    @Input() umbral: any[] = [];
    @Input() sociedades: any[] = [];
    @Input() empresas: EmpresasAnalistaModel[] = [];
    @Input() escenarios: any[] = [];
    @Input() formas_pago: any[] = [];
    @Input() mensajes: any[] = [];
    @Input() dataSignal: WritableSignal<AnalistaModel[]> = signal([]);
    @Input() filterListSignal: WritableSignal<FilterModel[]> = signal([]);
    @Input() notas: any[] = [];
    @Input() notasncnd: any[] = [];
    @Input() tempSignal: WritableSignal<AnalistaModel[]> = signal([]);




    @Input() filterSignal: WritableSignal<boolean> = signal(true);

    @Input() fecha: WritableSignal<{
        desde: string;
        hasta: string;
        ruc: string[]

    }> = signal({
        desde: '',
        hasta: '',
        ruc: []
    })
    @Input() mensajetable: string = "Mostrando registros del 0 al 0 de un total de  0 Registros";

    constructor() {
        let date = new Date();
        date.setFullYear(date.getFullYear() - 2);
        this.today = new Date().toISOString().split('T')[0];
        this.ini = date.toISOString().split('T')[0]

    }
    cargarEstado($event: any, contains: string, typedata: string, field: string) {

    }

    load(a: string, s: string, b: string, c: string) {
        this.fecha.set({
            desde: moment(b, 'YYYY-MM-DD').format('DD/MM/YYYY'),
            hasta: moment(c, 'YYYY-MM-DD').format('DD/MM/YYYY'),
            ruc: s.trim().length == 0 ? [] : s.split(',')
        })
        this.filterSignal.set(false);
        this.filterListSignal.set([]);

    }

    filtroEscenario($event: any, contains: string, typedata: string, field: string, control: any, control2: any) {
        let value = $event.target.value;
        if (value == "") {
            control.disabled = false;
            control2.disabled = false;
            this.filterGlobal($event, contains, typedata, field);
            return;
        }
        if (value != "L13" && value != "L14") {
            control.disabled = true;
            control2.disabled = true;
            this.filterGlobal($event, contains, typedata, field);
            return;
        }


        control.disabled = value === "L14";
        control2.disabled = value === "L13";

        this.filterGlobal($event, contains, typedata, field);
    }
    filtroFiltros($event: any, contains: string, typedata: string, field: string) {
        console.log($event)

        let value = $event.target.value;
        console.log(value)
        console.log(this.filterListSignal());


        if (value == "01") {
            this.filterGlobal({
                target: {
                    value: ""
                }
            }, contains, typedata, "par");
            return;
        }

        if (value == "false") {
            this.filterGlobal($event, contains, typedata, field);
            return;
        }
        if (value == "true") {
            this.filterGlobal($event, contains, typedata, field);
            return;
        }
        if (value == "") {
            this.filterGlobal({
                target: {
                    value: ""
                }
            }, contains, typedata, "par");
            this.filterGlobal({
                target: {
                    value: ""
                }
            }, contains, typedata, "umbral");

            return;
        }




    }
    filterEstadoFiltros($event: any, contains: string, typedata: string, field: string) {


        let value = $event.target.value;

        if (value == "") {
            this.filterGlobal({
                target: {
                    value: ""
                }
            }, contains, typedata, "par");
            this.filterGlobal({
                target: {
                    value: ""
                }
            }, contains, typedata, "umbral");
            this.filterGlobal({
                target: {
                    value: ""
                }
            }, contains, typedata, "tiponuevo");

            this.filterGlobal($event, contains, typedata, "parestado");
            return;
        } else {
            this.filterGlobal({
                target: {
                    value: "07"
                }
            }, contains, typedata, "tiponuevo");
            this.filterGlobal({
                target: {
                    value: "true"
                }
            }, contains, typedata, "par");
            /*this.filterGlobal($event, contains, typedata, field);*/
            this.filterGlobal($event, contains, typedata, "parestado");

            return;
        }

    }

    filterGlobal($event: any, contains: string, typedata: string, field: string) {

        console.log($event)
        // @ts-ignore
        let data;
        try {
            data = ($event.target as HTMLInputElement).value;
        } catch (e) {
            console.log(e)
            data = $event.value;
        }
        if (typedata == "date") {
            if (data != "") {
                data = this.convertDate(data);
            }
            if (data.length == 0) {
                this.filterListSignal.update(value => {
                    return value.filter(value => {
                        return value.field != field;
                    })
                })
                const llrepeat = this.filterListSignal().filter(value => {

                    return value.field == field
                })

                if (llrepeat.length > 0) {
                    this.filterListSignal.update(value => {
                        return value.filter(value => {
                            return value.field != field
                        });
                    })
                }
                this.filterListSignal().forEach((valued, index) => {
                    if (index == 0) {

                        this.dataSignal.set(this.tempSignal());

                        /*this.data = this.temp;*/
                    }
                    const temp = this.dataSignal().filter((value: any) => {
                        const valToCompare = (valued.field === 'prefix' && !value[valued.field]) ? 'INC' : value[valued.field];
                        if (valToCompare != null) {
                            return String(valToCompare).toLowerCase().includes(String(valued.value).toLowerCase());
                        }
                        return false;
                    })
                    /*this.data = temp;*/
                    this.dataSignal.set(temp);
                })
            } else {
                const llrepeat = this.filterListSignal().filter(value => {
                    return value.field == field
                })
                if (llrepeat.length > 0) {
                    this.filterListSignal.update(value => {
                        return value.filter(value => {
                            return value.field != field
                        });
                    })
                }
                const filterNew: FilterModel = {
                    value: data,
                    field: field
                };

                this.filterListSignal().push(filterNew);
                this.filterListSignal().forEach((valued, index) => {
                    if (index == 0) {
                        /*this.data = this.temp;*/
                        this.dataSignal.set(this.tempSignal());
                    }
                    const temp = this.dataSignal().filter((value: any) => {
                        const valToCompare = (valued.field === 'prefix' && !value[valued.field]) ? 'INC' : value[valued.field];
                        if (valToCompare != null) {
                            return String(valToCompare).toLowerCase().includes(String(valued.value).toLowerCase());
                        }
                        return false;
                    })
                    /*this.data = temp;*/
                    this.dataSignal.set(temp);
                })
            }
        } else {
            if (data.trim().length == 0) {
                this.filterListSignal.update(value => {
                    return value.filter(value => {
                        return value.field != field;
                    })
                })
                const llrepeat = this.filterListSignal().filter(value => {
                    return value.field == field
                })
                if (llrepeat.length > 0) {
                    this.filterListSignal.update(value => {
                        return value.filter(value => {
                            return value.field != field
                        });
                    })
                }
                if (this.filterListSignal().length == 0) {
                    /*this.data = this.temp;*/
                    this.dataSignal.set(this.tempSignal());

                }

                this.filterListSignal().forEach((valued, index) => {

                    if (index == 0) {
                        /*this.data = this.temp;*/
                        this.dataSignal.set(this.tempSignal());
                    }

                    const temp = this.dataSignal().filter((value: any) => {
                        const valToCompare = (valued.field === 'prefix' && !value[valued.field]) ? 'INC' : value[valued.field];
                        if (valToCompare != null) {
                            if (valued.field == "umbral") {
                                // @ts-ignore
                                return (Number(value[valued.field]) <= (Number(valued.value))) && Number(value[valued.field]) > 0
                            } else {
                                // @ts-ignore
                                return String(valToCompare).toLowerCase().includes(String(valued.value).toLowerCase());
                            }
                        } else {
                            return false;
                        }
                    })
                    this.dataSignal.set(temp);
                })
            } else {
                const llrepeat = this.filterListSignal().filter(value => {
                    return value.field == field
                })
                if (llrepeat.length > 0) {
                    this.filterListSignal.update(value => {
                        return value.filter(value => {
                            return value.field != field
                        });
                    })
                }
                const filterNew: FilterModel = {
                    value: data,
                    field: field
                };
                this.filterListSignal().push(filterNew);
                this.filterListSignal().forEach((valued, index) => {
                    if (index == 0) {
                        /*this.data = this.temp;*/
                        this.dataSignal.set(this.tempSignal());
                    }
                    const temp = this.dataSignal().filter((value: any) => {
                        const valToCompare = (valued.field === 'prefix' && !value[valued.field]) ? 'INC' : value[valued.field];
                        if (valToCompare != null) {
                            if (valued.field == "umbral") {
                                console.log(value[valued.field])
                                // @ts-ignore
                                return (Number(value[valued.field]) <= (Number(valued.value))) && Number(value[valued.field]) > 0
                            } else {
                                // @ts-ignore
                                return String(valToCompare).toLowerCase().includes(String(valued.value).toLowerCase());
                            }
                        } else {
                            return false;
                        }
                    })
                    /*this.data = temp;*/
                    this.dataSignal.set(temp);

                })
            }
        }


        if (this.filterListSignal().length == 0) {
            this.mensajetable = `Mostrando registros del 1 al ${this.dataSignal().filter(b => b.codComprobante != '01').length} de un total de  ${this.dataSignal().filter(b => b.codComprobante != '01').length} Registros`
        } else {
            this.mensajetable = `Mostrando registros del 1 al ${this.dataSignal().filter(b => b.codComprobante != '01').length} de un total de  ${this.dataSignal().filter(b => b.codComprobante != '01').length} registros (filtrado de un total de ${this.tempSignal().filter(b => b.codComprobante != '01').length})`
        }
        /*$event.value = ''*/
    }
    totalRows = 0;
    convertDate(date: any) {
        var datePart = date.match(/\d+/g),
            year = datePart[0],
            month = datePart[1],
            day = datePart[2];

        return day + '/' + month + '/' + year;
    }

}
