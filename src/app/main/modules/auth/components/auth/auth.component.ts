import {
    AfterViewInit,
    Component,
    Renderer2
} from '@angular/core';
import {
    FormBuilder,
    FormControl,
    FormGroup,
    ReactiveFormsModule
} from "@angular/forms";
import {
    AuthService
} from "@root/main/modules/auth/services/auth.service";
import {
    HttpClientModule
} from "@angular/common/http";
import {
    UtilService
} from "@root/main/core/services/util.service";
import {
    Router
} from "@angular/router";
import {
    LoadingService
} from "@root/main/shared/services/loading/loading.service";
import {
    NzMessageService
} from "ng-zorro-antd/message";

@Component({
    selector: 'dazzle-auth',
    standalone: true,
    imports: [ReactiveFormsModule, HttpClientModule],
    providers: [AuthService, LoadingService, NzMessageService],
    templateUrl: './auth.component.html',
    styleUrl: './auth.component.scss',
})
export class AuthComponent implements AfterViewInit {

    _formGroup: FormGroup;


    sso: boolean = false;

    // Nuevo: manejo de entorno
    envSelected: string = 'QAS';
    activeApiUrl: string = '';


    constructor(private message: NzMessageService, private readonly render: Renderer2, private builder: FormBuilder, private authService: AuthService, private utilService: UtilService, private loadingService: LoadingService, private router: Router) {

        this._formGroup = this.builder.group({

            username: new FormControl(""),
            password: new FormControl("")

        });

    }

    addFocus(el: HTMLDivElement, input: any) {
        this.render.addClass(el, "focus");
    }

    removeFocus(el: HTMLDivElement, input: any) {


        if (this._formGroup.getRawValue()[input].toString().trim().length == 0) {

            this.render.removeClass(el, "focus");
        }

    }

    createMessage(type: string, text: string): void {
        this.message.create(type, `${text}`);
    }

    ngOnInit(): void {
        // Inicializar selección desde localStorage
        try {
            const override = localStorage.getItem('DAZZLE_API_URL_OVERRIDE');
            if (override && override.trim().length > 0) {
                this.envSelected = 'DEV';
            } else {
                this.envSelected = 'QAS';
            }
        } catch (e) {
            this.envSelected = 'QAS';
        }
        this.updateActiveUrl();
    }

    // Maneja el cambio del select de entorno
    onEnvChange(value: any) {
        this.envSelected = value;

        try {
            if (value.value === 'DEV') {
                // Valor 'duro' para DEV, según lo solicitado
                localStorage.setItem('DAZZLE_API_URL_OVERRIDE', 'http://localhost:8081');
            } else {
                // QAS -> usar el environment por defecto (borrar override)
                localStorage.removeItem('DAZZLE_API_URL_OVERRIDE');
            }
        } catch (e) {
            // Ignorar si localStorage no está disponible
        }

        this.updateActiveUrl();
    }

    updateActiveUrl() {
        try {
            // Importar dinámicamente Config para evitar dependencias circulares en tiempo de carga
            // (Config es una clase estática — se puede importar desde @root/config)
            // Pero aquí usamos require para obtener el valor en tiempo de ejecución.
            // eslint-disable-next-line @typescript-eslint/no-var-requires
            const { Config } = require('@root/config');
            this.activeApiUrl = Config.API_URL;
        } catch (e) {
            // Fallback: mostrar vacío
            this.activeApiUrl = '';
        }
    }

    logInSSO() {
        this.loadingService.show();
        this.authService.sigInSSO().subscribe(value => {
            if (value.success) {
                this.authService.sigInSSODazzle(value.data.token).subscribe(value1 => {
                    if (value1.success) {
                        this.utilService.currentUser = value1;
                        this.router.navigate(['/home']).then(value2 => {
                        })
                    } else {

                        this.sso = false;
                    }
                }, error => {
                    this.sso = false;

                    this.loadingService.hide();
                }, () => {
                    this.loadingService.hide();
                })
            } else {
                this.sso = false;
            }
        }, error => {
            this.sso = false;

            this.loadingService.hide();
        }, () => {
            this.loadingService.hide();
        })
    }


    logIn() {

        let rawValue = this._formGroup.getRawValue();

        this.loadingService.show();

        this.authService.sigIn(rawValue).subscribe({

            next: (response) => {
                this.loadingService.hide();
                if (response.success) {
                    this.utilService.currentUser = response;
                    this.router.navigate(['/home']).then(value => {
                    })
                } else {
                    this.createMessage("error",response.message)
                }

            },
            error: (error) => {
                this.loadingService.hide();
                console.log(error);
            },
            complete: () => {
                this.loadingService.hide();
            }
        })


    }

    ngAfterViewInit(): void {

      /*  this.logInSSO()*/
    }

}
