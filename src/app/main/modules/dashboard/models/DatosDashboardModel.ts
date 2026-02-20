export interface DatosDashboardModel {
    cantidad: number;
    nombre: string;
}
export interface DatosUsuarioModel {


    datos: TablaDatosUsuarioEstadistica[];
    titulo: string;

}
export interface TablaDatosUsuarioEstadistica {
    usuario: string;
    cantidad: number
}