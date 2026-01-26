import {
    Component,
    OnInit
} from '@angular/core';
import {
    FormBuilder,
    FormControl,
    FormGroup,
    ReactiveFormsModule,
    Validators
} from "@angular/forms";
import {
    MessageService,
    SelectItem
} from "primeng/api";
import {
    DynamicDialogConfig,
    DynamicDialogRef
} from "primeng/dynamicdialog";
import {
    UserService
} from "@root/configuracion/modules/administracion-usuarios/services/user.service";
import {
    LoadingService
} from "@root/main/shared/services/loading/loading.service";
import {
    MultiSelectModule
} from "primeng/multiselect";
import {
    JsonPipe,
    NgClass,
    NgForOf,
    NgIf
} from "@angular/common";


@Component({
    selector: 'app-agregar-usuarios',
    templateUrl: './agregar-usuarios.component.html',
    standalone: true,
    imports: [
        MultiSelectModule,
        NgIf,
        ReactiveFormsModule,
        NgClass,
        NgForOf,
        JsonPipe
    ],
    styleUrls: ['./agregar-usuarios.component.scss']
})
export class AgregarUsuariosComponent implements OnInit {


    empresas: any[] = [];
    areas: any[] = [];
    tipo_usuarios: any[] = ["SAP", "NO_SAP"];
    role: any[] = ["ADMIN", "USER"]
    data: any;
    selectedModulos: SelectItem[] = [];
    id: any;
    dataUpdate: any;
    update: boolean = false;

    usuario: any;

    grupo: FormGroup = new FormGroup({
        nombre: new FormControl(''),
        apellido: new FormControl(''),
        dni: new FormControl(''),
        usuario: new FormControl(''),
        email: new FormControl(''),
        empresa: new FormControl(''),
        rol: new FormControl('NO_SAP'),
        accesos: new FormControl([]),
        password: new FormControl(''),
        tipoCuenta: new FormControl('USER'),  // Valor por defecto
        defecto: new FormControl(''),
        areas: new FormControl([])
    });

    modulos: SelectItem[] = [];


    constructor(
        private service: UserService,
        private builder: FormBuilder,
        private messageService: MessageService,
        private loading: LoadingService,
        public ref: DynamicDialogRef,
        public config: DynamicDialogConfig
    ) {
        this.selectedModulos = [];

        this.service.getEmpresas().subscribe(value => {
            this.empresas = value.data.map(value1 => {
                return {
                    idEmpres: value1.id,
                    nombre: value1.abbreviation
                }
            })
        })

        this.service.getModules().subscribe(value => {
            this.modulos = value.data.map(value1 => {
                return {
                    label: value1.name,
                    value: {
                        id: value1.id
                    }
                }
            })
        })

        this.service.getAreas().subscribe(value => {
            this.areas = value.data.map(value1 => {
                return {
                    label: value1,
                    value: value1
                }
            });
        })

        if (this.config.data == null) {
            console.log(this.config.data)
        } else {
            this.usuario = this.config.data;
            console.log(this.usuario)
            this.update = true;
            this.grupo.controls['nombre'].setValue(this.config.data.nombres)
            this.grupo.controls['apellido'].setValue(this.config.data.apellidos)
            this.grupo.controls['dni'].setValue(this.config.data.nro_documento)
            this.grupo.controls['usuario'].setValue(this.config.data.usuario)
            this.grupo.controls['email'].setValue(this.config.data.correo)
            this.grupo.controls['empresa'].setValue(this.config.data.idEmpresa.id)
            this.grupo.controls['rol'].setValue(this.config.data.tipo_usuario)
            this.grupo.controls['password'].setValue(this.config.data.clave)
            this.grupo.controls['tipoCuenta'].setValue(this.config.data.rol)
            this.grupo.controls['defecto'].setValue(this.config.data.defecto)

            // Convertir accesos a formato correcto para el multiselect
            let accesosFormateados = [];
            if (this.config.data.accesos && Array.isArray(this.config.data.accesos)) {
                accesosFormateados = this.config.data.accesos.map((value: any) => {
                    return {
                        id: value.id
                    }
                });
            }

            // Convertir areas a formato correcto para el multiselect
            let areasFormateadas = [];
            if (this.config.data.areas) {
                if (Array.isArray(this.config.data.areas)) {
                    areasFormateadas = this.config.data.areas.map((value: any) => value);
                } else if (typeof this.config.data.areas === 'string') {
                    // Si viene como string separado por ; o ,
                    areasFormateadas = this.config.data.areas.split(/[;,]/).map((a: string) => a.trim()).filter((a: string) => a);
                }
            }

            this.grupo.patchValue({
                accesos: accesosFormateados,
                areas: areasFormateadas
            })
        }
    }

    ngOnInit(): void {
    }

    getControls() {
        return this.grupo.getRawValue();
    }

    /**
     * Asegura que el valor sea un array válido
     */
    private ensureArray(value: any): any[] {
        // Si es null o undefined, retornar array vacío
        if (value == null) {
            return [];
        }

        // Si ya es un array, retornarlo
        if (Array.isArray(value)) {
            return value;
        }

        // Si es un string vacío, retornar array vacío
        if (typeof value === 'string' && value.trim() === '') {
            return [];
        }

        // En cualquier otro caso, retornar array vacío
        return [];
    }

    agregarUsuario() {
        let payload = this.grupo.getRawValue();
        console.log('Payload antes de procesar:', payload)

        // Asegurar que defecto tenga un valor válido
        payload.defecto = payload.defecto == '' || payload.defecto == null ? '' : payload.defecto;

        // IMPORTANTE: Si el tipo es SAP, tipoCuenta debe tener un valor por defecto
        // porque RoleConst no acepta valores vacíos
        if (payload.rol === 'SAP' && (!payload.tipoCuenta || payload.tipoCuenta === '')) {
            payload.tipoCuenta = 'USER';  // Valor por defecto cuando es usuario SAP
        }

        // Si tipoCuenta está vacío por cualquier razón, asignar valor por defecto
        if (!payload.tipoCuenta || payload.tipoCuenta === '') {
            payload.tipoCuenta = 'USER';
        }

        // Procesar accesos: convertir a array de IDs
        let accesosIds = [];
        if (payload.accesos && Array.isArray(payload.accesos) && payload.accesos.length > 0) {
            accesosIds = payload.accesos.map((item: any) => {
                // Si el item tiene la propiedad 'id', extraerla
                if (item && typeof item === 'object' && item.id) {
                    return { id: item.id };
                }
                // Si es un número directamente
                if (typeof item === 'number') {
                    return { id: item };
                }
                return item;
            });
        }

        // Asegurar que areas sea un array válido
        let areasArray = this.ensureArray(payload.areas);

        // Construir el payload final con arrays garantizados
        const finalPayload = {
            ...payload,
            accesos: accesosIds,  // Array de objetos {id: number} o array vacío
            areas: areasArray,    // Array de strings o array vacío
            tipoCuenta: payload.tipoCuenta  // Asegurar que siempre tenga valor
        };

        console.log('Payload final a enviar:', finalPayload);

        if (this.update) {
            finalPayload.id = this.usuario.idUsuario;
            this.service.updateUser(finalPayload).subscribe({
                next: (value) => {
                    console.log(value);
                    if (value.success) {
                        this.messageService.add({
                            severity: 'success',
                            summary: 'Éxito',
                            detail: value.message || 'Usuario actualizado correctamente'
                        });
                        this.ref.close(true);
                    } else {
                        this.messageService.add({
                            severity: 'error',
                            summary: 'Error',
                            detail: value.message || 'Error al actualizar usuario'
                        });
                    }
                },
                error: (error) => {
                    console.error('Error:', error);
                    this.messageService.add({
                        severity: 'error',
                        summary: 'Error',
                        detail: error.error?.message || 'Error al actualizar usuario'
                    });
                }
            });
        } else {
            this.service.createUser(finalPayload).subscribe({
                next: (value) => {
                    console.log(value);
                    if (value.success) {
                        this.messageService.add({
                            severity: 'success',
                            summary: 'Éxito',
                            detail: value.message || 'Usuario creado correctamente'
                        });
                        this.ref.close(true);
                    } else {
                        this.messageService.add({
                            severity: 'error',
                            summary: 'Error',
                            detail: value.message || 'Error al crear usuario'
                        });
                    }
                },
                error: (error) => {
                    console.error('Error:', error);
                    this.messageService.add({
                        severity: 'error',
                        summary: 'Error',
                        detail: error.error?.message || 'Error al crear usuario'
                    });
                }
            });
        }
    }
}