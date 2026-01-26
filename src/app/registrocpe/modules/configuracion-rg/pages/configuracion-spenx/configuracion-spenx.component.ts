import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DynamicCrudApiService } from '../../services/dynamic-crud-api.service';
import { DynamicMessageService, Message } from '../../services/dynamic-message.service';
import { DynamicTableTreeComponent as DynamicTableTreeExpandedComponent, TreeNodeEvent, EditObjectEvent } from '../../components/dynamic-table-tree-expanded.component';
import { DynamicTableContentComponent } from '../../components/dynamic-table-content.component';
import { ViewsViewerComponent } from '../../components/views-viewer.component';
import { ProcedureExecutorComponent } from '../../components/procedure-executor.component';
import { QueryEditorComponent } from '../../components/query-editor.component';
import { ObjectEditorComponent } from '../../components/object-editor.component';
import { TableMetadata, NodeType, ObjectEditorData } from '../../models/dynamic-crud.models';
import { Subscription } from 'rxjs';
import {
  LiberacionConfigComponent
} from "@root/registrocpe/modules/configuracion-rg/components/liberacion-config/liberacion-config.component";
import {
  ConfiguracionRgComponent
} from "@root/registrocpe/modules/configuracion-rg/pages/configuracion-rg/configuracion-rg.component";

export interface MenuItem {
  label: string;
  icon: string;
  route?: string;
  command?: () => void;
  badge?: string;
}

@Component({
  selector: 'app-configuracion-spenx',
  standalone: true,
  imports: [
    CommonModule,
    DynamicTableTreeExpandedComponent,
    DynamicTableContentComponent,
    ViewsViewerComponent,
    ProcedureExecutorComponent,
    QueryEditorComponent,
    ObjectEditorComponent,
    LiberacionConfigComponent,
    ConfiguracionRgComponent
  ],
  templateUrl: './configuracion-spenx.component.html',
  styleUrl: './configuracion-spenx.component.scss'
})
export class ConfiguracionSpenxComponent implements OnInit, OnDestroy {

  loading = false;

  // Control del árbol expandible
  expandedNodes: { [key: string]: boolean } = {
    'sistema': true,
    'database': false
  };

  menuItems: MenuItem[] = [

    {
      label: 'Áreas CECO',
      icon: '👥',
      command: () => this.selectView('ceco')
    },

    {
      label: 'Workflow',
      icon: '⚙️',
      command: () => this.selectView('workflow')
    },
    {
      label: 'Tablas Dinámicas RG_*',
      icon: '🗂️',
      command: () => this.selectView('tablas-dinamicas'),
      badge: 'NUEVO'
    }
  ];

  currentView: string = 'ceco';
  selectedItem: MenuItem | null = null;

  // Para el CRUD Dinámico expandido
  tables: string[] = [];
  currentTable: string | null = null;
  currentMetadata: TableMetadata | null = null;
  statusText: string = 'Listo';

  // Para gestión de vistas, procedures y queries
  currentViewName: string | null = null;
  currentProcedureName: string | null = null;
  activeContentType: 'table' | 'view' | 'procedure' | 'query' | 'summary' = 'summary';

  // Para el editor de objetos
  editorData: ObjectEditorData | null = null;
  showEditor: boolean = false;

  // Mensajes
  messages: Message[] = [];
  private messageSubscription?: Subscription;

  constructor(
    private apiService: DynamicCrudApiService,
    private messageService: DynamicMessageService
  ) { }

  ngOnInit(): void {
    // Seleccionar primera opción por defecto
    this.selectedItem = this.menuItems[0];

    // Suscribirse a mensajes
    this.messageSubscription = this.messageService.messages$.subscribe(
      (message) => {
        this.messages.push(message);
        // Auto-remover después de 5 segundos
        setTimeout(() => {
          this.messages = this.messages.filter(m => m !== message);
        }, 5000);
      }
    );
  }

  ngOnDestroy(): void {
    if (this.messageSubscription) {
      this.messageSubscription.unsubscribe();
    }
  }

  selectView(view: string): void {
    this.currentView = view;
    this.selectedItem = this.menuItems.find(item =>
      item.command?.toString().includes(view)
    ) || null;

    // Si cambia a tablas dinámicas, cargar automáticamente las tablas
    if (view === 'tablas-dinamicas') {
      this.loadTables();
    }
  }

  isActive(item: MenuItem): boolean {
    return this.selectedItem === item;
  }

  // Métodos para el CRUD Dinámico
  loadTables(): void {
    this.statusText = 'Cargando tablas...';
    this.apiService.getTables().subscribe({
      next: (response) => {
        this.tables = response.tables;
        this.statusText = `${response.count} tablas encontradas`;
        this.messageService.success(`${response.count} tablas RG_* cargadas correctamente`);
      },
      error: (err) => {
        this.statusText = 'Error al cargar tablas';
        this.messageService.error(`Error: ${err.message}`);
      }
    });
  }

  onTableSelected(tableName: string): void {
    this.currentTable = tableName;
    this.loadMetadata(tableName);
  }

  loadMetadata(tableName: string): void {
    this.apiService.getTableMetadata(tableName).subscribe({
      next: (metadata) => {
        this.currentMetadata = metadata;
        this.statusText = `Tabla ${tableName} seleccionada`;
      },
      error: (err) => {
        this.messageService.error(`Error al cargar metadata: ${err.message}`);
      }
    });
  }

  refresh(): void {
    if (this.currentTable) {
      this.onTableSelected(this.currentTable);
    } else {
      this.loadTables();
    }
  }

  removeMessage(message: Message): void {
    this.messages = this.messages.filter(m => m !== message);
  }

  // Manejar selección de nodos del árbol expandido
  onTreeNodeSelected(event: TreeNodeEvent): void {
    switch (event.type) {
      case NodeType.TABLE:
        this.activeContentType = 'table';
        this.currentTable = event.data.tableName;
        this.currentViewName = null;
        this.currentProcedureName = null;
        this.loadMetadata(event.data.tableName);
        break;

      case NodeType.VIEW:
        this.activeContentType = 'view';
        this.currentViewName = event.data.viewName;
        this.currentTable = null;
        this.currentProcedureName = null;
        this.statusText = `Vista: ${event.data.viewName}`;
        break;

      case NodeType.PROCEDURE:
        this.activeContentType = 'procedure';
        this.currentProcedureName = event.data.procedureName;
        this.currentTable = null;
        this.currentViewName = null;
        this.statusText = `Procedimiento: ${event.data.procedureName}`;
        break;

      case NodeType.NEW_QUERY:
        this.activeContentType = 'query';
        this.currentTable = null;
        this.currentViewName = null;
        this.currentProcedureName = null;
        this.statusText = 'Editor de Queries SQL';
        this.messageService.info('Editor de SQL listo. Escribe tu query y ejecuta con F5');
        break;

      default:
        this.activeContentType = 'summary';
        this.currentTable = null;
        this.currentViewName = null;
        this.currentProcedureName = null;
    }
  }

  // Manejar evento de edición de objetos (click derecho)
  onEditObject(event: EditObjectEvent): void {
    this.editorData = {
      type: event.type,
      name: event.name
    };
    this.showEditor = true;
    this.statusText = `Editando ${event.type === 'view' ? 'Vista' : 'SP'}: ${event.name}`;
  }

  // Cerrar el editor
  onEditorClose(): void {
    this.showEditor = false;
    this.editorData = null;
  }

  // Cuando se guarda correctamente el objeto
  onEditorSaved(): void {
    this.messageService.success('Objeto guardado correctamente');
  }

  // Toggle de nodos del árbol
  toggleNode(nodeId: string): void {
    this.expandedNodes[nodeId] = !this.expandedNodes[nodeId];
  }
}
