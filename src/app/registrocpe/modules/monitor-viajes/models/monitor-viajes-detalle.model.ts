export interface MonitorViajeDetalleModel {
    clase_gto:          string;
    cuenta:            string;
    descripcion_cuenta: string;
    importe:           number;
    moneda:            string;
    impto:             string;
    descripcion:       string;
    tcomp:             number;
    comprobante:       Comprobante;
    ruc:               string;
    razon_social:      string;
    fecha_contabilidad:Date;
    fecha_emision:      Date;
    open:              boolean;
    texto:             string;
    ceco:              string;
    orden:             string;
    pep:               string;
    documento:         string;
    ejercicio:         string;
    validacion_sunat:  string | null;  // Added SUNAT validation field
}

export interface Comprobante{
    nombre: string;
    id_pdf: string;
}