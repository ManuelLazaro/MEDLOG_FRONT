


export interface UserModel {
    idUsuario: number
    idEmpresa: IdEmpresa
    estado: boolean
    nombres: string
    apellidos: string
    nro_documento: string
    usuario: string
    correo: string
    accesos: Acceso[]
    tipo_usuario: string
}

export interface IdEmpresa {
    id: number
    name: string
    ruc: string
    activate: Activate
    abbreviation: string
    createAt: string
}

export interface Activate {
    activate: boolean
}

export interface Acceso {
    id: number
    name: string
    enabled: boolean
    attributes: Attribute[]
    createAt: string
    groupName: string
}

export interface Attribute {
    name: string
    value: string
}
