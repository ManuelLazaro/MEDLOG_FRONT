export const EMAIL_CONFIGURACION_TABLE = [
    {
    "titulo": "Identificador",
    "field": "id",
    tipo: 'texto'
}, {
    "titulo": "IMAP Habilitado",
    "field": "imap",
    tipo: 'checkbox'

}, {
    "titulo": "Azure Habilitado",
    "field": "azure",
    tipo: 'checkbox'
}, {
    "titulo": "Correo Electrónico",
    "field": "email",
    tipo: 'texto'
}, {
    "titulo": "Contraseña",
    "field": "password",
    tipo: 'texto'
}, {
    "titulo": "Habilitado",
    "field": "enabled",
    tipo: 'checkbox'
}, {
    "titulo": "Ruta de Descarga de Archivos",
    "field": "filesDownloadPath",
    tipo: 'texto'
}, {
    "titulo": "Identificador de Usuario",
    "field": "userId",
    tipo: 'texto'
}, {
    "titulo": "URL de Graph",
    "field": "graphUrl",
    tipo: 'texto'
}, {
    "titulo": "Identificador de Directorio",
    "field": "directoryId",
    tipo: 'texto'
}, {
    "titulo": "Carpeta de Correo Electrónico",
    "field": "folderEmail",
    tipo: 'texto'
}, {
    "titulo": "Identificador de Cliente",
    "field": "clientId",
    tipo: 'texto'
}, {
    "titulo": "Secreto",
    "field": "secret",
    tipo: 'texto'
}, {
    "titulo": "Alcance",
    "field": "scope",
    tipo: 'texto'
}, {
    "titulo": "Servidor Host",
    "field": "host",
    tipo: 'texto'
}, {
    "titulo": "Nombre de Usuario",
    "field": "username",
    tipo: 'texto'
}, {
    "titulo": "Tamaño de Descarga de Correos Electrónicos",
    "field": "sizeEmailsDownload",
    tipo: 'texto'
}, {
    "titulo": "Fecha de Creación",
    "field": "created",
    tipo: 'fecha'
}, {
    "titulo": "Autoridad",
    "field": "authority",
    tipo: 'texto'
}]
export const EMPRESAS_CONFIGURACION_TABLE = [
    {
    "titulo": "Identificador",
    "field": "id",
    tipo: 'texto'
}, {
    "titulo": "RUC",
    "field": "ruc",
    tipo: 'texto'
}, {
    "titulo": "Nombre",
    "field": "name",
    tipo: 'texto'
}, {
    "titulo": "Abreviatura",
    "field": "abbreviation",
    tipo: 'texto'
}, {
    "titulo": "Activado",
    "field": "activate",
    tipo: 'checkbox'
}, {
    "titulo": "Fecha de Creación",
    "field": "created",
    tipo: 'fecha'
}]
export const SAP_CONFIGURACION_TABLE = [
    {
    "titulo": "Identificador",
    "field": "id",
    tipo: 'texto'
}, {
    "titulo": "Nombre de Usuario",
    "field": "username",
    tipo: 'texto'
}, {
    "titulo": "Contraseña",
    "field": "password",
    tipo: 'texto'
}, {
    "titulo": "Servidor",
    "field": "server",
    tipo: 'texto'
}, {
    "titulo": "Cliente",
    "field": "client",
    tipo: 'texto'
}, {
    "titulo": "Instancia",
    "field": "insta",
    tipo: 'texto'
}, {
    "titulo": "Idioma",
    "field": "language",
    tipo: 'texto'
}, {
    "titulo": "Activo",
    "field": "active",
    tipo: 'checkbox'
}]
export const PADRONES_CONFIGURACION_TABLE = [
    {
    "titulo": "Identificador",
    "field": "id",
    tipo: 'texto'
}, {
    "titulo": "RUC",
    "field": "ruc",
    tipo: 'texto'
}, {
    "titulo": "Razón Social",
    "field": "razonSocial",
    tipo: 'texto'
}, {
    "titulo": "Apartir Del",
    "field": "apartirDel",
    tipo: 'texto'
}, {
    "titulo": "Resolución",
    "field": "resolucion",
    tipo: 'texto'
}, {
    "titulo": "Estado",
    "field": "estado",
    tipo: 'checkbox'
}, {
    "titulo": "Fecha de Registro",
    "field": "fechaRegistro",
    tipo: 'fecha'
}]
export const ESCENARIOS_CONFIGURACION_TABLE = [
    {
        "titulo": "ID",
        "field": "id",
        tipo: 'texto'
    },
    {
        "titulo": "Nombre",
        "field": "name",
        tipo: 'texto'
    },
    {
        "titulo": "Prefijo",
        "field": "prefix",
        tipo: 'texto'
    },
    {
        "titulo": "Activado",
        "field": "activate",
        tipo: 'checkbox'
    },
    {
        "titulo": "Fecha de Creación",
        "field": "createdDate",
        tipo: 'fecha'
    },
    {
        "titulo": "Número de Orden",
        "field": "orderNumber",
        tipo: 'texto'
    },
    {
        "titulo": "Descripción",
        "field": "description",
        tipo: 'texto'
    }
];
export const MESSAGE_CONFIGURACION_TABLE = [

    {
        "titulo": "Asunto",
        "field": "subject",
        "tipo": "texto"
    },
    {
        "titulo": "Código de Mensaje",
        "field": "codeMessage",
        "tipo": "texto"
    },

    {
        "titulo": "Activo",
        "field": "estado",
        "tipo": "checkbox"
    },

    {
        "titulo": "Fecha Inicio",
        "field": "startDate",
        "tipo": "fecha"
    },





    {
        "titulo": "Módulo del Sistema",
        "field": "systemModule",
        "tipo": "texto"
    },
    {
        "titulo": "Tipo de Mensaje",
        "field": "messageType",
        "tipo": "texto"
    },
    {
      titulo: "Respuesta Automatica",
      tipo: "checkbox",
      field: "respuestaAutomatica"
    },

    {
        "titulo": "Mensaje",
        "field": "message",
        "tipo": "texto"
    }
];



export const DOCUMENTOS_CONFIGURACION_TABLE =[
    {
        "titulo": "ID",
        "field": "id",
        "tipo": "texto"
    },
    {
        "titulo": "Nombre",
        "field": "name",
        "tipo": "texto"
    },
    {
        "titulo": "Fecha de Creación",
        "field": "createdDate",
        "tipo": "fecha"
    },

    {
        "titulo": "Orden",
        "field": "orderNumber",
        "tipo": "texto"
    },
    {
        "titulo": "Etiqueta",
        "field": "label",
        "tipo": "texto"
    },
    {
        "titulo": "Cantidad Analizados",
        "field": "cantidadAnalizados",
        "tipo": "texto"
    }
];