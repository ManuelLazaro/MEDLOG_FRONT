export interface ConfigFactoringModel{
    id: number
    asunto_conformidad: string
    asunto_disconformidad: string
    cuerpo_correo_disconformidad: string
    cuerpo_correo_conformidad:string;
    para_factoring:string;
    motivo_disconformidad: number
    lista_blanca:string;
    ruta_carpeta_archivos_enviados: string
    sustento_disconformidad: string
    para_conformidad: string
}