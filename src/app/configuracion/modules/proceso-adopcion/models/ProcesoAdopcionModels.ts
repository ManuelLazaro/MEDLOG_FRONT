export class  MensajesModel{

    id:number;
    mensaje:string;
    codigo:string;

    constructor() {
        this.id=0;
        this.mensaje="";
        this.codigo="";
    }

}
export class ProveedorModel{

    ruc:string;
    razon_social:string;



    constructor() {

        this.ruc="";
        this.razon_social="";
    }
}