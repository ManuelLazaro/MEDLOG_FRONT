export interface MetricaUsuarioContabilizacionesModel{

    usuario: string
    comprobante: string
    ruc: string
    cod_comprobante: string
    contabilizado_dazzle: string
    fecha_contabilizacion: string

}
export interface UsuarioContabilizacion {
    usuario: string;
    tiempoMaximo: string;
    tiempoMinimo: string;
    tiempoPromedio: string;
    valorMaximo:number;
    valorMinimo:number;
    valorPromedio:number

}
export interface AgrupacionPendientes {
    dias7: any[];
    dias14: any[];
    dias21: any[];
    mayor21: any[];
}