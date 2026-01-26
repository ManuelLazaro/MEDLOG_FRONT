export interface TableConfigurationDefaultModel{
    _embedded: Embedded;
}
export interface Embedded {
    data: any[]
}
export interface TableDefaultModel{
    titulo: string;
    field: string;
    tipo:string;
}