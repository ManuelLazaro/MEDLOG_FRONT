import moment
    from "moment-timezone";

export class DatosUsuarioConsignacion{
    fechaContabilizacion: any;
    status: boolean;
    docSap: string;
    fechaBase: any;
    cabecera:string;
    pdfurl:string;
    clasedoc:string;
    centroCoste:string;
    importeFise: number;
    impuestoFise: number;
    importeOtro: number;
    impuestoOtro: number;



    constructor() {

        this.status = false;
        this.docSap = '';
        this.fechaBase = '';
        this.fechaContabilizacion = moment(new Date().toLocaleString("en-CA", {
                         year: 'numeric',
                         month: '2-digit',
                         day: '2-digit',
                         timeZone: "America/lima"
                     })).format("YYYY-MM-DD");
        this.fechaBase=moment(new Date().toLocaleString("en-CA", {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            timeZone: "America/lima"
        })).format("YYYY-MM-DD");
        this.cabecera = '';
        this.pdfurl = '';
        this.clasedoc = '';
        this.centroCoste = '';
        this.importeFise = 0;
        this.impuestoFise = 0;
        this.importeOtro = 0;
        this.impuestoOtro = 0;


    }
}