export class  ContabilizarFB60Model{

  posicion:string;
  open:boolean=false;
  cuenta_mayor:string;
  importe:number;
  texto:string;
  centro_coste:string;
  cuenta:string;
  impuesto:string;
  debehaber:string;
  pep:string;
  orden:string;




  constructor(posicion: string, cuenta_mayor: string, importe: number, centro_coste: string, cuenta: string, impuesto: string, debehaber: string,texto:string,pep:string,orden:string) {
    this.posicion = posicion;
    this.cuenta_mayor = cuenta_mayor;
    this.importe = importe;
    this.centro_coste = centro_coste;
    this.cuenta = cuenta;
    this.impuesto = impuesto;
    this.debehaber = debehaber;
    this.texto=texto
    this.pep=pep;
    this.orden=orden;
  }



}

export function generateBuild(posicion:string): ContabilizarFB60Model {
  return new ContabilizarFB60Model(posicion,"", 0, "", "", "",
    posicion ==  "1"?   "31" :"40"

    ,"","","");
}
