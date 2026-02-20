export function SAP_BADGE(hesmigo: any, datosFacturaElement: any, fondoContabilizar: any, mensajeFinal: any) {
  switch (hesmigo.numeroMensaje) {

    case "009":

      return {
        mensaje: "OK",
        color: "#7ace4c",
        fontColor: "white",
        subtext: "APTO PARA CONTABILIZAR"
      }

    case "008":
      if (fondoContabilizar == 0) {
        console.log(hesmigo)
        console.log(fondoContabilizar)
        return {
          mensaje: "CONTABILIZADO",
          color: "#7ace4c",
          fontColor: "white",
          subtext: hesmigo.textoMensaje
        }
      } else {

        return {
          mensaje: "CONTABILIZADO",
          color: "red",
          fontColor: "white",
          subtext: hesmigo.textoMensaje
        }
      }
    case "029":
      if (fondoContabilizar == 0) {
        console.log(hesmigo)
        console.log(fondoContabilizar)
        return {
          mensaje: "CONTABILIZADO",
          color: "#7ace4c",
          fontColor: "white",
          subtext: hesmigo.textoMensaje
        }
      } else {

        return {
          mensaje: "CONTABILIZADO",
          color: "red",
          fontColor: "white",
          subtext: hesmigo.textoMensaje
        }
      }


    case "016":

      mensajeFinal.mensaje = "ERROR";
      mensajeFinal.color = "red";
      mensajeFinal.fontColor = "white";
      mensajeFinal.subtext = hesmigo.textoMensaje;

      return {
        mensaje: "OK",
        color: "#7ace4c",
        fontColor: "white",
        subtext: "APTO PARA CONTABILIZAR"
      }


    case "026":

      return {
        mensaje: "OK",
        color: "#7ace4c",
        fontColor: "white",
        subtext: hesmigo.textoMensaje
      }

    case "010":
      if (hesmigo.remplazado && hesmigo.remplazado.toString().trim().length != 0) {
        return {
          mensaje: "ANULADO",
          color: "#ffbb44",
          fontColor: "white",
          subtext: hesmigo.textoMensaje
        }
      }
      return {
        mensaje: "ERROR",
        color: "red",
        fontColor: "white",
        subtext: hesmigo.textoMensaje
      }
    case "029":
      return {
        mensaje: "OK",
        color: "#7ace4c",
        fontColor: "white",
        subtext: hesmigo.textoMensaje
      }
    case "030":
      return {
        mensaje: "OK",
        color: "#7ace4c",
        fontColor: "white",
        subtext: hesmigo.textoMensaje
      }

    default:

      return {
        mensaje: "ERROR",
        color: "red",
        fontColor: "white",
        subtext: hesmigo.textoMensaje
      }

  }
}


export const sap_error = {
  mensaje: "Error",
  color: "red",
  fontColor: "white", subtext: ""
}

export const sap_ok = {
  mensaje: "Ok",
  color: "#7ace4c",
  fontColor: "white", subtext: ""
}
export const sap_no = {
  mensaje: "NO",
  color: "#7ace4c",
  fontColor: "white", subtext: ""
}
export const sap_none = {
  mensaje: "",
  color: "transparent",
  fontColor: "transparent", subtext: ""
}

export const sap_contabilizado = {
  mensaje: "FACTURA CONTABILIZADA",
  color: "#7ace4c",
  fontColor: "white", subtext: ""
}
export const sap_documentoContabilizado = {
  mensaje: "CONTABILIZADO",
  color: "#7ace4c",
  fontColor: "white", subtext: ""
}
export const sap_documentoContabilizadoError = {
  mensaje: "CONTABILIZADO",
  color: "#7ace4c",
  fontColor: "white", subtext: ""
}


export const sap_pendiente = {
  mensaje: "PENDIENTE",
  color: "#ffbb44",
  fontColor: "black", subtext: ""
}

export const sap_apto = {
  mensaje: "APTO PARA CONTABILIZAR",
  color: "#7ace4c",
  fontColor: "white", subtext: ""
}
