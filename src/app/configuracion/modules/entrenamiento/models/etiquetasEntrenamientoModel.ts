export interface EtiquetasEntrenamientoModel{

  idEtiqueta: number;
  etiqueta: string;

}

export interface EtiquetaEntrenamientoResponse{
  code: number;
  datos: EtiquetasEntrenamientoModel[];
}


export interface Intent {
  tag: string
  content: string
}
export interface ContenidoEntrenamientoResponse {
  intents: Intent[]
}