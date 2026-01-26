import moment
    from "moment-timezone";

export class DatosUsuarioServiciosPublicos{

    fechaContabilizacion: any;
    importe: string;
    igv:string;
    status: boolean;
    docSap: string;
    importeTotal: string;
    fechaBase: any;
    fechaEmision:any;
    cabecera:string;
    pdfurl:string;
    clasedoc:string;
    ruc:string;
    moneda:string="PEN";
    sociedad:string="";
    tipoDocumento="14";
    comprobante:string;


    constructor() {
        this.importeTotal = '';
        this.importe = '';
        this.igv = '';
        this.status = false;
        this.docSap = '';
        this.fechaBase = moment(new Date().toLocaleString("en-CA", {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            timeZone: "America/lima"
        })).format("YYYY-MM-DD");
        this.fechaContabilizacion = moment(new Date().toLocaleString("en-CA", {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            timeZone: "America/lima"
        })).format("YYYY-MM-DD");
        this.fechaEmision = moment(new Date().toLocaleString("en-CA", {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            timeZone: "America/lima"
        })).format("YYYY-MM-DD");
        this.cabecera = '';
        this.pdfurl = '';
        this.clasedoc = '';
        this.ruc = '';
        this.comprobante = '';
    }
}