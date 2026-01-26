import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, takeUntil, forkJoin } from 'rxjs';

// PrimeNG imports
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { CheckboxModule } from 'primeng/checkbox';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TableModule } from 'primeng/table';
import { PaginatorModule } from 'primeng/paginator';
import { MultiSelectModule } from 'primeng/multiselect';
import { CalendarModule } from 'primeng/calendar';
import { FileUploadModule } from 'primeng/fileupload';
import { TabViewModule } from 'primeng/tabview';
import { ChartModule } from 'primeng/chart';
import { BadgeModule } from 'primeng/badge';
import { MessageService, ConfirmationService } from 'primeng/api';

// Services y models
import { RgUserService } from '../../services/rg-user.service';
import {
  RgUser,
  RoleSistema,
  ObjetoSistema,
  Sociedad,
  UsuarioRolObjetoSociedad,
  TipoRole,
  TipoObjeto,
  TIPO_ROLE_LABELS,
  TIPO_OBJETO_LABELS,
  UsuarioCreateRequest,
  UsuarioUpdateRequest,
  PermisoCreateRequest,
  UsuarioSearchFilters,
  DashboardStats, Area
} from '../../models/administracion-usuarios.models';

interface TabSection {
  id: string;
  title: string;
  active: boolean;
}

@Component({
  selector: 'app-administracion-usuarios-rg',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    DialogModule,
    ButtonModule,
    InputTextModule,
    DropdownModule,
    CheckboxModule,
    ToastModule,
    ConfirmDialogModule,
    TableModule,
    PaginatorModule,
    MultiSelectModule,
    CalendarModule,
    FileUploadModule,
    TabViewModule,
    ChartModule,
    BadgeModule
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './administracion-usuarios-rg.component.html',
  styleUrl: './administracion-usuarios-rg.component.scss'
})
export class AdministracionUsuariosRgComponent implements OnInit, OnDestroy {

  // ========== ESTADO GENERAL ==========
  private destroy$ = new Subject<void>();
  private searchSubject = new Subject<string>();
  loading = false;
  activeTab = 'usuarios';

  // ========== TABS DEL SISTEMA ==========
  tabs: TabSection[] = [
    {id: 'usuarios', title: 'Usuarios', active: true},
    {id: 'roles', title: 'Roles del Sistema', active: false},
    {id: 'objetos', title: 'Objetos del Sistema', active: false},
    {id: 'sociedades', title: 'Sociedades', active: false},
    {id: 'dashboard', title: 'Dashboard', active: false}
  ];

  // ========== DATOS Y CATÁLOGOS ==========
  users: RgUser[] = [];
  roles: RoleSistema[] = [];
  objetos: ObjetoSistema[] = [];
  sociedades: Sociedad[] = [];
  areas : Area[]=[];
  permisos: UsuarioRolObjetoSociedad[] = [];
  passwordResets: any[] = [];
  dashboardStats: DashboardStats | null = null;

  // ========== PAGINACIÓN Y BÚSQUEDA ==========
  currentData: any[] = [];
  totalRecords = 0;
  currentPage = 0;
  pageSize = 50;
  searchTerm = '';

  // ========== SELECCIÓN MÚLTIPLE ==========
  selectedItems: any[] = [];

  // ========== DIÁLOGOS ==========
  showUserDialog = false;
  showRoleDialog = false;
  showObjetoDialog = false;
  showSociedadDialog = false;
  showPermisosDialog = false;
  showImportDialog = false;
  showAdvancedSearchDialog = false;

  // ========== FORMULARIOS ==========
  userForm!: FormGroup;
  roleForm!: FormGroup;
  objetoForm!: FormGroup;
  sociedadForm!: FormGroup;
  permisoForm!: FormGroup;
  advancedSearchForm!: FormGroup;

  // ========== ESTADO DE FORMULARIOS ==========
  isEditMode = false;
  currentUserId: number | null = null;
  currentRoleId: number | null = null;
  currentObjetoId: number | null = null;
  currentSociedadId: number | null = null;
  currentPermisoUserId: number | null = null;

  // ========== FILTROS AVANZADOS ==========
  advancedFilters: UsuarioSearchFilters = {};

  // ========== CONSTANTES PARA TEMPLATES ==========
  readonly TipoRole = TipoRole;
  readonly TipoObjeto = TipoObjeto;
  readonly TIPO_ROLE_LABELS = TIPO_ROLE_LABELS;
  readonly TIPO_OBJETO_LABELS = TIPO_OBJETO_LABELS;

  constructor(
    private rgUserService: RgUserService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private fb: FormBuilder
  ) {
    this.initializeForms();
  }

  ngOnInit(): void {
    this.setupSearchSubscription();
    this.loadInitialData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ========== INICIALIZACIÓN ==========

  private initializeForms(): void {
    this.userForm = this.fb.group({
      username: ['', [Validators.required, Validators.minLength(3)]],
      nombre: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      sociedades: [[]],
      codigoAcreedor: [''],
      userSap: ['none'],
      passwordSap: ['none'],
      userField: [''],
      activo: [true],
      primerLogin: [false],
      passwordTemporal: [false],
      areas:[[]]
    });

    this.roleForm = this.fb.group({
      nombre: ['', Validators.required],
      descripcion: [''],
      activo: [true]
    });

    this.objetoForm = this.fb.group({
      nombre: ['', Validators.required],
      tipo: ['', Validators.required],
      activo: [true]
    });

    this.sociedadForm = this.fb.group({
      nombre: ['', Validators.required],
      codigo: ['', Validators.required],
      activo: [true]
    });

    this.permisoForm = this.fb.group({
      usuarioId: ['', Validators.required],
      rolId: ['', Validators.required],
      objetoId: ['', Validators.required],
      sociedadId: [''],
      todasSociedades: [false],
      activo: [true]
    });

    this.advancedSearchForm = this.fb.group({
      username: [''],
      nombre: [''],
      email: [''],
      sociedad: [''],
      activo: [null],
      primerLogin: [null],
      passwordTemporal: [null],
      fechaCreacionDesde: [''],
      fechaCreacionHasta: [''],
      tienePermisos: [null],
      roles: [[]],
      objetos: [[]],
      sociedades: [[]]
    });
  }

  private setupSearchSubscription(): void {
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(searchTerm => {
      this.searchTerm = searchTerm;
      this.loadDataForActiveTab();
    });
  }

  private loadInitialData(): void {
    this.loading = true;

    // Cargar catálogos
    forkJoin({
      catalogos: this.rgUserService.getAllCatalogos(),
      stats: this.rgUserService.getDashboardStats()
    }).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (result) => {
        if (result.catalogos.success) {
          this.roles = result.catalogos.data.roles;
          this.objetos = result.catalogos.data.objetos;
          this.sociedades = result.catalogos.data.sociedades;
          this.areas=result.catalogos.data.areas.map(bb=>{
            return {
              codigo :bb,
              nombre:bb
            }
          })
        }

        if (result.stats.success) {
          this.dashboardStats = result.stats.data;
        }

        this.loadDataForActiveTab();
      },
      error: (error) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Error al cargar datos iniciales'
        });
        this.loading = false;
      }
    });
  }

  // ========== GESTIÓN DE TABS ==========

  switchTab(tabId: string): void {
    this.tabs.forEach(tab => tab.active = tab.id === tabId);
    this.activeTab = tabId;
    this.selectedItems = [];
    this.searchTerm = '';
    this.currentPage = 0;
    this.loadDataForActiveTab();
  }

  loadDataForActiveTab(): void {
    this.loading = true;

    switch (this.activeTab) {
      case 'usuarios':
        this.loadUsers();
        break;
      case 'roles':
        this.loadRoles();
        break;
      case 'objetos':
        this.loadObjetos();
        break;
      case 'sociedades':
        this.loadSociedades();
        break;
      case 'permisos':
        this.loadPermisos();
        break;
      case 'password-reset':
        this.loadPasswordResets();
        break;
      case 'dashboard':
        this.loadDashboard();
        break;
      default:
        this.loading = false;
    }
  }

  // ========== CARGA DE DATOS ==========

  private loadUsers(): void {
    this.rgUserService.getAllUsers(this.currentPage, this.pageSize, this.searchTerm)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.users = response.data.content;
            this.currentData = this.users;
            this.totalRecords = response.data.totalElements;
          }
          this.loading = false;
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Error al cargar usuarios'
          });
          this.loading = false;
        }
      });
  }

  private loadRoles(): void {
    this.rgUserService.getAllRoles()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.currentData = response.data;
          }
          this.loading = false;
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Error al cargar roles'
          });
          this.loading = false;
        }
      });
  }

  private loadObjetos(): void {
    this.rgUserService.getAllObjetos()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.currentData = response.data;
          }
          this.loading = false;
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Error al cargar objetos'
          });
          this.loading = false;
        }
      });
  }

  private loadSociedades(): void {
    this.rgUserService.getAllSociedades()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.currentData = response.data;
          }
          this.loading = false;
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Error al cargar sociedades'
          });
          this.loading = false;
        }
      });
  }

  private loadPermisos(): void {
    // Para permisos, necesitamos mostrar todos los permisos del sistema
    // Esto requeriría un endpoint adicional en el backend
    this.loading = false;
    this.currentData = [];
  }

  private loadPasswordResets(): void {
    this.rgUserService.getPasswordResets(this.currentPage, this.pageSize)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.currentData = response.data.content;
            this.totalRecords = response.data.totalElements;
          }
          this.loading = false;
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Error al cargar solicitudes de reset'
          });
          this.loading = false;
        }
      });
  }

  private loadDashboard(): void {
    this.rgUserService.getDashboardStats()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.dashboardStats = response.data;
          }
          this.loading = false;
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Error al cargar estadísticas'
          });
          this.loading = false;
        }
      });
  }

  // ========== OPERACIONES CRUD ==========

  openCreateDialog(): void {
    this.isEditMode = false;

    switch (this.activeTab) {
      case 'usuarios':
        this.currentUserId = null;
        this.userForm.reset();
        this.userForm.patchValue({
          sociedades: [],
          activo: true,
          primerLogin: true,
          passwordTemporal: true,
          areas:[]
        });
        this.showUserDialog = true;
        break;

      case 'roles':
        this.currentRoleId = null;
        this.roleForm.reset();
        this.roleForm.patchValue({activo: true});
        this.showRoleDialog = true;
        break;

      case 'objetos':
        this.currentObjetoId = null;
        this.objetoForm.reset();
        this.objetoForm.patchValue({activo: true});
        this.showObjetoDialog = true;
        break;

      case 'sociedades':
        this.currentSociedadId = null;
        this.sociedadForm.reset();
        this.sociedadForm.patchValue({activo: true});
        this.showSociedadDialog = true;
        break;

      default:
        this.messageService.add({
          severity: 'warn',
          summary: 'Advertencia',
          detail: 'Crear no disponible para esta pestaña'
        });
    }
  }

  openEditDialog(item: any): void {
    this.isEditMode = true;

    switch (this.activeTab) {
      case 'usuarios':
        this.currentUserId = item.id;
        // Convertir sociedad y areas a array si vienen como string
        const userData = {
          ...item,
          sociedad: this.convertToArray(item.sociedad, 'sociedades'),
          areas: this.convertToArray(item.areas, 'areas')
        };
        this.userForm.patchValue(userData);
        this.showUserDialog = true;
        break;

      case 'roles':
        this.currentRoleId = item.id;
        this.roleForm.patchValue(item);
        this.showRoleDialog = true;
        break;

      case 'objetos':
        this.currentObjetoId = item.id;
        this.objetoForm.patchValue(item);
        this.showObjetoDialog = true;
        break;

      case 'sociedades':
        this.currentSociedadId = item.id;
        this.sociedadForm.patchValue(item);
        this.showSociedadDialog = true;
        break;
    }
  }

  saveUser(): void {
    if (this.userForm.invalid) {
      this.markFormGroupTouched(this.userForm);
      return;
    }

    this.loading = true;
    const userData = { ...this.userForm.value };

    // Convertir arrays a strings separados por punto y coma para el backend
    if (Array.isArray(userData.sociedad)) {
      userData.sociedad = userData.sociedad.length > 0 ? userData.sociedad.join(';') : null;
    }

    if (Array.isArray(userData.areas)) {
      userData.areas = userData.areas.length > 0 ? userData.areas.join(';') : null;
    }

    const operation = this.isEditMode
      ? this.rgUserService.updateUser(this.currentUserId!, userData)
      : this.rgUserService.createUser(userData);

    operation.pipe(takeUntil(this.destroy$)).subscribe({
      next: (response) => {
        if (response.success) {
          this.messageService.add({
            severity: 'success',
            summary: 'Éxito',
            detail: `Usuario ${this.isEditMode ? 'actualizado' : 'creado'} exitosamente`
          });
          this.showUserDialog = false;
          this.loadDataForActiveTab();
        }
        this.loading = false;
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: `Error al ${this.isEditMode ? 'actualizar' : 'crear'} usuario`
        });
        this.loading = false;
      }
    });
  }

  saveRole(): void {
    if (this.roleForm.invalid) {
      this.markFormGroupTouched(this.roleForm);
      return;
    }

    this.loading = true;
    const roleData = this.roleForm.value;

    const operation = this.isEditMode
      ? this.rgUserService.updateRole(this.currentRoleId!, roleData)
      : this.rgUserService.createRole(roleData);

    operation.pipe(takeUntil(this.destroy$)).subscribe({
      next: (response) => {
        if (response.success) {
          this.messageService.add({
            severity: 'success',
            summary: 'Éxito',
            detail: `Rol ${this.isEditMode ? 'actualizado' : 'creado'} exitosamente`
          });
          this.showRoleDialog = false;
          this.loadDataForActiveTab();
        }
        this.loading = false;
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: `Error al ${this.isEditMode ? 'actualizar' : 'crear'} rol`
        });
        this.loading = false;
      }
    });
  }

  saveObjeto(): void {
    if (this.objetoForm.invalid) {
      this.markFormGroupTouched(this.objetoForm);
      return;
    }

    this.loading = true;
    const objetoData = this.objetoForm.value;

    const operation = this.isEditMode
      ? this.rgUserService.updateObjeto(this.currentObjetoId!, objetoData)
      : this.rgUserService.createObjeto(objetoData);

    operation.pipe(takeUntil(this.destroy$)).subscribe({
      next: (response) => {
        if (response.success) {
          this.messageService.add({
            severity: 'success',
            summary: 'Éxito',
            detail: `Objeto ${this.isEditMode ? 'actualizado' : 'creado'} exitosamente`
          });
          this.showObjetoDialog = false;
          this.loadDataForActiveTab();
        }
        this.loading = false;
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: `Error al ${this.isEditMode ? 'actualizar' : 'crear'} objeto`
        });
        this.loading = false;
      }
    });
  }

  saveSociedad(): void {
    if (this.sociedadForm.invalid) {
      this.markFormGroupTouched(this.sociedadForm);
      return;
    }

    this.loading = true;
    const sociedadData = this.sociedadForm.value;

    const operation = this.isEditMode
      ? this.rgUserService.updateSociedad(this.currentSociedadId!, sociedadData)
      : this.rgUserService.createSociedad(sociedadData);

    operation.pipe(takeUntil(this.destroy$)).subscribe({
      next: (response) => {
        if (response.success) {
          this.messageService.add({
            severity: 'success',
            summary: 'Éxito',
            detail: `Sociedad ${this.isEditMode ? 'actualizada' : 'creada'} exitosamente`
          });
          this.showSociedadDialog = false;
          this.loadDataForActiveTab();
        }
        this.loading = false;
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: `Error al ${this.isEditMode ? 'actualizar' : 'crear'} sociedad`
        });
        this.loading = false;
      }
    });
  }

  // ========== GESTIÓN DE PERMISOS ==========

  openPermisosDialog(user: RgUser): void {
    this.currentPermisoUserId = user.id!;
    this.loadUserPermisos(user.id!);
    this.permisoForm.controls["usuarioId"].setValue(user.id!)
    this.showPermisosDialog = true;
  }

  private loadUserPermisos(userId: number): void {
    this.rgUserService.getPermisosByUsuario(userId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.permisos = response.data;
          }
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Error al cargar permisos del usuario'
          });
        }
      });
  }

  addPermiso(): void {
    if (this.permisoForm.invalid) {
      this.markFormGroupTouched(this.permisoForm);
      return;
    }

    const permisoData: PermisoCreateRequest = {
      ...this.permisoForm.value,
      usuarioId: this.currentPermisoUserId
    };

    this.rgUserService.createPermiso(permisoData)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.messageService.add({
              severity: 'success',
              summary: 'Éxito',
              detail: 'Permiso agregado exitosamente'
            });
            this.permisoForm.reset();
            this.loadUserPermisos(this.currentPermisoUserId!);
          }
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Error al agregar permiso'
          });
        }
      });
  }

  removePermiso(permiso: UsuarioRolObjetoSociedad): void {
    this.confirmationService.confirm({
      message: '¿Está seguro que desea eliminar este permiso?',
      header: 'Confirmación',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.rgUserService.deletePermiso(permiso.id!)
          .pipe(takeUntil(this.destroy$))
          .subscribe({
            next: (response) => {
              if (response.success) {
                this.messageService.add({
                  severity: 'success',
                  summary: 'Éxito',
                  detail: 'Permiso eliminado exitosamente'
                });
                this.loadUserPermisos(this.currentPermisoUserId!);
              }
            },
            error: () => {
              this.messageService.add({
                severity: 'error',
                summary: 'Error',
                detail: 'Error al eliminar permiso'
              });
            }
          });
      }
    });
  }

  // ========== SELECCIÓN MÚLTIPLE ==========

  toggleSelectAll(): void {
    if (this.selectedItems.length === this.currentData.length) {
      this.selectedItems = [];
    } else {
      this.selectedItems = [...this.currentData];
    }
  }

  isSelected(item: any): boolean {
    return this.selectedItems.some(selected => selected.id === item.id);
  }

  toggleSelection(item: any): void {
    const index = this.selectedItems.findIndex(selected => selected.id === item.id);
    if (index > -1) {
      this.selectedItems.splice(index, 1);
    } else {
      this.selectedItems.push(item);
    }
  }

  // ========== BÚSQUEDA Y FILTROS ==========

  onSearch(): void {
    this.searchSubject.next(this.searchTerm);
  }

  openAdvancedSearch(): void {
    this.showAdvancedSearchDialog = true;
  }

  executeAdvancedSearch(): void {
    if (this.advancedSearchForm.invalid) {
      this.markFormGroupTouched(this.advancedSearchForm);
      return;
    }

    this.loading = true;
    const searchFilters = this.advancedSearchForm.value;

    // Limpiar valores vacíos
    Object.keys(searchFilters).forEach(key => {
      if (searchFilters[key] === '' || searchFilters[key] === null ||
        (Array.isArray(searchFilters[key]) && searchFilters[key].length === 0)) {
        delete searchFilters[key];
      }
    });

    this.rgUserService.searchUsers({
      ...searchFilters,
      page: 0,
      size: this.pageSize
    }).pipe(takeUntil(this.destroy$)).subscribe({
      next: (response) => {
        if (response.success) {
          this.users = response.data.content;
          this.currentData = this.users;
          this.totalRecords = response.data.totalElements;
          this.currentPage = 0;
          this.advancedFilters = searchFilters;

          this.messageService.add({
            severity: 'success',
            summary: 'Búsqueda Completada',
            detail: `Se encontraron ${this.totalRecords} resultados`
          });
        }
        this.loading = false;
        this.showAdvancedSearchDialog = false;
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Error al realizar búsqueda avanzada'
        });
        this.loading = false;
      }
    });
  }

  clearAdvancedFilters(): void {
    this.advancedSearchForm.reset();
    this.advancedFilters = {};
    this.searchTerm = '';
    this.currentPage = 0;
    this.loadDataForActiveTab();
  }

  // ========== OPERACIONES CRUD (CONTINUACIÓN) ==========

  deleteItem(item: any): void {
    this.confirmationService.confirm({
      message: `¿Está seguro que desea ${item.activo ? 'desactivar' : 'activar'} este elemento?`,
      header: 'Confirmación',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.toggleItemStatus(item);
      }
    });
  }

  private toggleItemStatus(item: any): void {
    this.loading = true;

    let operation;

    switch (this.activeTab) {
      case 'usuarios':
        operation = item.activo
          ? this.rgUserService.deactivateUser(item.id)
          : this.rgUserService.activateUser(item.id);
        break;
      case 'roles':
        operation = item.activo
          ? this.rgUserService.deactivateRole(item.id)
          : this.rgUserService.activateRole(item.id);
        break;
      case 'objetos':
        operation = item.activo
          ? this.rgUserService.deactivateObjeto(item.id)
          : this.rgUserService.activateObjeto(item.id);
        break;
      case 'sociedades':
        operation = item.activo
          ? this.rgUserService.deactivateSociedad(item.id)
          : this.rgUserService.activateSociedad(item.id);
        break;
      default:
        this.loading = false;
        return;
    }

    operation.pipe(takeUntil(this.destroy$)).subscribe({
      next: (response) => {
        if (response.success) {
          this.messageService.add({
            severity: 'success',
            summary: 'Éxito',
            detail: `Elemento ${item.activo ? 'desactivado' : 'activado'} exitosamente`
          });
          this.loadDataForActiveTab();
        }
        this.loading = false;
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Error al cambiar estado del elemento'
        });
        this.loading = false;
      }
    });
  }

  // ========== MÉTODOS ADICIONALES PARA FUNCIONALIDAD COMPLETA ==========

  downloadTemplate(): void {
    this.rgUserService.downloadImportTemplate('excel')
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (blob) => {
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = 'plantilla_usuarios.xlsx';
          link.click();
          window.URL.revokeObjectURL(url);
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Error al descargar plantilla'
          });
        }
      });
  }

  resetUserPassword(user: RgUser): void {
    this.confirmationService.confirm({
      message: `¿Está seguro que desea resetear la contraseña de ${user.username}?`,
      header: 'Confirmar Reset de Contraseña',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.rgUserService.resetPassword(user.id!)
          .pipe(takeUntil(this.destroy$))
          .subscribe({
            next: (response) => {
              if (response.success) {
                this.messageService.add({
                  severity: 'success',
                  summary: 'Éxito',
                  detail: 'Contraseña reseteada exitosamente'
                });
                this.loadDataForActiveTab();
              }
            },
            error: () => {
              this.messageService.add({
                severity: 'error',
                summary: 'Error',
                detail: 'Error al resetear contraseña'
              });
            }
          });
      }
    });
  }

  generatePasswordReset(user: RgUser): void {
    this.rgUserService.generatePasswordReset(user.id!)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.messageService.add({
              severity: 'success',
              summary: 'Éxito',
              detail: 'Código de recuperación generado exitosamente'
            });
          }
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Error al generar código de recuperación'
          });
        }
      });
  }

  // ========== VALIDACIONES EN TIEMPO REAL ==========

  validateUsername(): void {
    const username = this.userForm.get('username')?.value;
    if (username && username.length >= 3) {
      this.rgUserService.validateUsername(username)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (response) => {
            if (response.success && !response.data.available) {
              this.userForm.get('username')?.setErrors({'usernameExists': true});
            }
          },
          error: () => {
            // Error silencioso en validación
          }
        });
    }
  }

  validateEmail(): void {
    const email = this.userForm.get('email')?.value;
    if (email && this.userForm.get('email')?.valid) {
      this.rgUserService.validateEmail(email)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (response) => {
            if (response.success && !response.data.available) {
              this.userForm.get('email')?.setErrors({'emailExists': true});
            }
          },
          error: () => {
            // Error silencioso en validación
          }
        });
    }
  }

  // ========== HELPERS PARA DROPDOWN Y OPCIONES ==========

  getDropdownOptions(type: 'roles' | 'objetos' | 'sociedades') {
    switch (type) {
      case 'roles':
        return this.roles.filter(r => r.activo).map(r => ({
          label: r.nombre,
          value: r.id
        }));
      case 'objetos':
        return this.objetos.filter(o => o.activo).map(o => ({
          label: o.nombre,
          value: o.id
        }));
      case 'sociedades':
        return this.sociedades.filter(s => s.activo).map(s => ({
          label: s.nombre,
          value: s.id
        }));
      default:
        return [];
    }
  }

  getTipoObjetoOptions() {
    return [
      {label: 'Entregas a Rendir', value: 'ERE'},
      {label: 'Reembolso', value: 'REE'},
      {label: 'Anticipo al Proveedor', value: 'APR'},
      {label: 'Caja Chica', value: 'CCH'}
    ];
  }

  // ========== MÉTODOS PARA TABS ESPECÍFICAS ==========

  refreshCurrentTab(): void {
    this.loadDataForActiveTab();
  }

  hasUnsavedChanges(): boolean {
    return this.userForm.dirty || this.roleForm.dirty ||
      this.objetoForm.dirty || this.sociedadForm.dirty;
  }

  canDeactivate(): boolean {
    if (this.hasUnsavedChanges()) {
      return confirm('Hay cambios sin guardar. ¿Está seguro que desea salir?');
    }
    return true;
  }

  // ========== PAGINACIÓN ==========

  onPageChange(event: any): void {
    this.currentPage = event.page;
    this.pageSize = event.rows;
    this.loadDataForActiveTab();
  }

  // ========== EXPORTACIÓN E IMPORTACIÓN ==========

  exportData(): void {
    switch (this.activeTab) {
      case 'usuarios':
        this.exportUsers();
        break;
      case 'permisos':
        this.exportPermisos();
        break;
      default:
        this.messageService.add({
          severity: 'warn',
          summary: 'Advertencia',
          detail: 'Exportación no disponible para esta pestaña'
        });
    }
  }

  private exportUsers(): void {
    this.rgUserService.exportUsers('excel', false)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (blob) => {
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `usuarios_${new Date().toISOString().split('T')[0]}.xlsx`;
          link.click();
          window.URL.revokeObjectURL(url);
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Error al exportar usuarios'
          });
        }
      });
  }

  private exportPermisos(): void {
    this.rgUserService.exportPermisos()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (blob) => {
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `permisos_${new Date().toISOString().split('T')[0]}.xlsx`;
          link.click();
          window.URL.revokeObjectURL(url);
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Error al exportar permisos'
          });
        }
      });
  }

  openImportDialog(): void {
    this.showImportDialog = true;
  }

  onFileUpload(event: any): void {
    const file = event.files[0];
    if (file) {
      this.rgUserService.importUsers(file)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (response) => {
            if (response.success) {
              this.messageService.add({
                severity: 'success',
                summary: 'Éxito',
                detail: `Importación completada. ${response.data.successful} usuarios procesados correctamente.`
              });
              this.showImportDialog = false;
              this.loadDataForActiveTab();
            }
          },
          error: () => {
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'Error al importar usuarios'
            });
          }
        });
    }
  }

  // ========== OPERACIONES MASIVAS ==========

  bulkActivate(): void {
    if (this.selectedItems.length === 0) return;

    const userIds = this.selectedItems.map(user => user.id);
    this.rgUserService.bulkActivateUsers(userIds)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.messageService.add({
              severity: 'success',
              summary: 'Éxito',
              detail: `${response.data.successful} usuarios activados correctamente`
            });
            this.selectedItems = [];
            this.loadDataForActiveTab();
          }
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Error en operación masiva'
          });
        }
      });
  }

  bulkDeactivate(): void {
    if (this.selectedItems.length === 0) return;

    const userIds = this.selectedItems.map(user => user.id);
    this.rgUserService.bulkDeactivateUsers(userIds)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.messageService.add({
              severity: 'success',
              summary: 'Éxito',
              detail: `${response.data.successful} usuarios desactivados correctamente`
            });
            this.selectedItems = [];
            this.loadDataForActiveTab();
          }
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Error en operación masiva'
          });
        }
      });
  }

  bulkResetPasswords(): void {
    if (this.selectedItems.length === 0) return;

    this.confirmationService.confirm({
      message: `¿Está seguro que desea resetear las contraseñas de ${this.selectedItems.length} usuarios?`,
      header: 'Confirmación',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        const userIds = this.selectedItems.map(user => user.id);
        this.rgUserService.bulkResetPasswords(userIds)
          .pipe(takeUntil(this.destroy$))
          .subscribe({
            next: (response) => {
              if (response.success) {
                this.messageService.add({
                  severity: 'success',
                  summary: 'Éxito',
                  detail: `${response.data.successful} contraseñas reseteadas correctamente`
                });
                this.selectedItems = [];
                this.loadDataForActiveTab();
              }
            },
            error: () => {
              this.messageService.add({
                severity: 'error',
                summary: 'Error',
                detail: 'Error en operación masiva'
              });
            }
          });
      }
    });
  }

  // ========== UTILIDADES Y HELPERS ==========

  getCurrentTime(): string {
    return new Date().toLocaleTimeString();
  }

  /**
   * Marca todos los controles de un FormGroup como touched para mostrar errores de validación
   */
  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();

      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }

  getStatusBadgeClass(activo: boolean): string {
    return activo ? 'sap-status-badge active' : 'sap-status-badge inactive';
  }

  getStatusText(activo: boolean): string {
    return activo ? 'Activo' : 'Inactivo';
  }

  getTotalPages(): number {
    return Math.ceil(this.totalRecords / this.pageSize);
  }

  /**
   * Convierte el valor de sociedad/areas a array para el multiSelect
   * Maneja: null, undefined, arrays de strings, arrays de objetos, strings "ALL", strings con comas o punto y coma
   */
  private convertToArray(value: any, type?: string): any[] {
    if (!value) {
      return [];
    }

    // Si ya es un array
    if (Array.isArray(value)) {
      // Si el array contiene objetos con la propiedad 'codigo', extraer solo los códigos
      if (value.length > 0 && typeof value[0] === 'object' && value[0].codigo) {
        return value.map(item => item.codigo);
      }
      // Si ya es un array de strings, retornarlo directamente
      return value;
    }

    // Si es un string, convertirlo a array
    if (typeof value === 'string') {
      // Si es "ALL", retornar todos los códigos según el tipo
      if (value === 'ALL') {
        return type === 'sociedades'
          ? this.sociedades.map(s => s.codigo)
          : this.areas.map(area => area.codigo);
      }
      // Si contiene punto y coma, dividir por punto y coma
      if (value.includes(';')) {
        return value.split(';').map(v => v.trim()).filter(v => v);
      }
      // Si contiene comas, dividir por comas (compatibilidad)
      if (value.includes(',')) {
        return value.split(',').map(v => v.trim()).filter(v => v);
      }
      // Si es un solo valor, retornarlo como array
      return [value.trim()].filter(v => v);
    }

    return [];
  }

  // ========== CONSTANTES PARA TEMPLATE ==========
  protected readonly Math = Math;
}
