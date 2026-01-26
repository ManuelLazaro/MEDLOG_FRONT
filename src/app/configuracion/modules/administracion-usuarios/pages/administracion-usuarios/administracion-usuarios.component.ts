import {
    Component,
    OnInit,
    ViewChild
} from '@angular/core';

import {
    Table
} from "primeng/table";
import {
    MenuItem,
    MessageService
} from "primeng/api";
import {
    Menu
} from "primeng/menu";
import {
    DialogService
} from "primeng/dynamicdialog";
import {
    LoadingService
} from "@root/main/shared/services/loading/loading.service";
import {
    UserService
} from "@root/configuracion/modules/administracion-usuarios/services/user.service";
import {
    ActualizarClaveComponent
} from "@root/configuracion/modules/administracion-usuarios/components/actualizar-clave/actualizar-clave.component";
import {
    AgregarUsuariosComponent
} from "@root/configuracion/modules/administracion-usuarios/components/agregar-usuarios/agregar-usuarios.component";
import {
    Acceso,
    UserModel
} from "@root/configuracion/modules/administracion-usuarios/models/UserModels";


@Component({
    selector: 'app-reporte-correo',
    templateUrl: './administracion-usuarios.component.html',
    styleUrls: ['./administracion-usuarios.component.scss']
})
export class AdministracionUsuariosComponent implements OnInit {


    userSelected: any;

    data: UserModel[]=[];

    colheader: string[] = ["Nombre y Apellidos", "N° Documento", "Usuario", "Correo", "Empresa", "Tipo Usuario","Areas", "Accesos", "Estado"];

    fields: string[] = ["nombres", "nro_documento", "usuario", "correo", "empresa", "tipo_usuario", "accesos","areas", "estado_usuario" ];


    items: MenuItem[] = [];


    @ViewChild('dt') dt!: Table;

    itemsdefault:MenuItem[] = [
        {
            label: "Habilitar/Deshabilitar",
            command: event => {


                if (this.userSelected.estado == 1) {
                    let resp = confirm("¿Estas segur@ que quieres deshabilitar este usuario?")

                    if (resp) {
                        this.service.changeEstadoUsuario(this.userSelected.idUsuario, String(0)).subscribe((value: any) => {

                            if (value.code == 1) {

                                this.message.add({
                                    severity: 'success',
                                    summary: value?.mensaje,
                                    key: 'main'
                                });

                            } else {
                                this.message.add({
                                    severity: 'error',
                                    summary: value?.mensaje,
                                    key: 'main'
                                });

                            }

                            this.loadUserData();
                        })
                    }


                } else {
                    let resp = confirm("¿Estas segur@ que quieres habilitar este usuario?")

                    if (resp) {
                        this.service.changeEstadoUsuario(this.userSelected.idUsuario, String(1)).subscribe((value: any) => {

                            if (value.code == 1) {

                                this.message.add({
                                    severity: 'success',
                                    summary: value?.mensaje,
                                    key: 'main'
                                });

                            } else {
                                this.message.add({
                                    severity: 'error',
                                    summary: value?.mensaje,
                                    key: 'main'
                                });

                            }
                            this.loadUserData();
                        })
                    }
                }


            }
        }, {
            label: "Actualizar Datos",
            command: event => {


                console.log(this.userSelected)


                this.dialogService.open(AgregarUsuariosComponent, {

                    data: this.userSelected,
                    dismissableMask: true,
                    closable: true,
                    showHeader: true,
                    style: {
                        maxHeight: '100%',
                        background: 'white',
                        width: '780px',
                        bottom: '8%'
                    },

                    header: "Actualizar Datos",
                    modal: true,
                    rtl: true


                }).onClose.subscribe(value => {
                    this.loadUserData();
                });


            }
        }]

    constructor(private service: UserService, private loading: LoadingService, public dialogService: DialogService, private message: MessageService) {

        this.items = [
          {
            label: "Habilitar/Deshabilitar",
            command: event => {


                if (this.userSelected.estado == 1) {
                    let resp = confirm("¿Estas segur@ que quieres deshabilitar este usuario?")

                    if (resp) {
                        this.service.changeEstadoUsuario(this.userSelected.idUsuario, String(0)).subscribe((value: any) => {

                            if (value.code == 1) {

                                this.message.add({
                                    severity: 'success',
                                    summary: value?.mensaje,
                                    key: 'main'
                                });

                            } else {
                                this.message.add({
                                    severity: 'error',
                                    summary: value?.mensaje,
                                    key: 'main'
                                });

                            }

                            this.loadUserData();
                        })
                    }


                } else {
                    let resp = confirm("¿Estas segur@ que quieres habilitar este usuario?")

                    if (resp) {
                        this.service.changeEstadoUsuario(this.userSelected.idUsuario, String(1)).subscribe((value: any) => {

                            if (value.code == 1) {

                                this.message.add({
                                    severity: 'success',
                                    summary: value?.mensaje,
                                    key: 'main'
                                });

                            } else {
                                this.message.add({
                                    severity: 'error',
                                    summary: value?.mensaje,
                                    key: 'main'
                                });

                            }
                            this.loadUserData();
                        })
                    }
                }


            }
        }, {
            label: "Actualizar Datos",
            command: event => {


                console.log(this.userSelected)


                this.dialogService.open(AgregarUsuariosComponent, {

                    data: this.userSelected,
                    dismissableMask: true,
                    closable: true,
                    showHeader: true,

                    style: {
                        maxHeight: '100%',
                        background: 'white',
                        width: '780px',
                        bottom: '8%'
                    },

                    header: "Actualizar Datos",
                    modal: true,
                    rtl: true


                }).onClose.subscribe(value => {
                    this.loadUserData();
                });


            }
        }]


    }

    filterGlobal(e: any, contains: string) {
        this.dt.filterGlobal(e, 'contains');
    }

    ngOnInit(): void {
        this.loadUserData();
    }

    loadUserData() {
        this.loading.show()
        this.service.getUsers().subscribe(value => {
            this.data = value.data;
            this.loading.hide()


        }, error => {
            this.loading.hide()
        })
    }


    toogleMenu($event: MouseEvent, menu: Menu, usuario: any) {

        this.userSelected = usuario;
        this.items=this.itemsdefault;
        menu.toggle($event);
    }

    toggleModal() {

        this.dialogService.open(AgregarUsuariosComponent, {
            dismissableMask: true,
            closable: true,
            showHeader: true,
            style: {
                maxHeight: '100%',
                background: 'white',
                width: '780px',
                bottom: '8%'
            },
            data:null,
            header: "Actualizar Datos",
            modal: true,
            rtl: true
        }).onClose.subscribe(value => {
            this.loadUserData();
        })

    }

    getAccesos(accesos: Acceso[]) {

        return accesos.map(a=>a.name);

    }
}
