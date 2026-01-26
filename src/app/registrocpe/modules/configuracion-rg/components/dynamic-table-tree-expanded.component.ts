import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DynamicCrudApiService } from '../services/dynamic-crud-api.service';
import { NodeType, ProcedureInfo } from '../models/dynamic-crud.models';

export interface TreeNodeEvent {
  type: NodeType;
  data: any;
}

export interface EditObjectEvent {
  type: 'view' | 'procedure';
  name: string;
}

@Component({
  selector: 'app-dynamic-table-tree',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="table-tree">
      <div class="tree-node header-main" [class.expanded]="isExpanded" (click)="toggleExpand()">
        <span class="node-icon">{{ isExpanded ? '▼' : '▶' }}</span>
        <span class="node-label">🖥️ Base de Datos Principal</span>
      </div>

      <div *ngIf="isExpanded" class="tree-children">
        <div class="tree-node level-2 header-db" [class.expanded]="isDatabaseExpanded" (click)="toggleDatabase()">
          <span class="node-icon">{{ isDatabaseExpanded ? '▼' : '▶' }}</span>
          <span class="node-label">🗄️ Configuración del Sistema</span>
        </div>

        <div *ngIf="isDatabaseExpanded" class="tree-children">
          <!-- Todas las Tablas -->
          <div class="tree-node level-3 header-tables" [class.expanded]="isTablesExpanded" (click)="toggleTables()">
            <span class="node-icon">{{ isTablesExpanded ? '▼' : '▶' }}</span>
            <span class="node-label">📁 Tablas de Configuración</span>
            <span *ngIf="tables.length > 0" class="node-count">({{ tables.length }})</span>
          </div>

          <div *ngIf="isTablesExpanded" class="tree-children">
            <div *ngFor="let table of tables"
                 class="tree-node level-4 table-item"
                 [class.selected]="selectedType === 'table' && selectedData === table"
                 (click)="selectTable(table, $event)">
              <span class="node-icon">📋</span>
              <span class="node-label">{{ getTableDisplayName(table) }}</span>
            </div>
          </div>

          <!-- Nueva Query -->
          <div class="tree-node level-3 new-query-item"
               [class.selected]="selectedType === 'new-query'"
               (click)="selectNewQuery($event)">
            <span class="node-icon">💻</span>
            <span class="node-label">➕ Crear Nueva Consulta</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .table-tree {
      user-select: none;
      font-size: 14px;
      color: #d4d4d4;
      line-height: 1.5;
    }

    .tree-node {
      display: flex;
      align-items: center;
      padding: 6px 10px;
      cursor: pointer;
      transition: background 0.2s;
      gap: 8px;
      border-radius: 4px;
      margin-bottom: 2px;

      &:hover {
        background: #2a2d2e;
      }

      &.selected {
        background: #094771;
      }
    }

    .table-item {
      align-items: flex-start;
      
      .node-label {
        white-space: normal;
        word-wrap: break-word;
        overflow-wrap: break-word;
        line-height: 1.4;
      }
    }

    .tree-children {
      margin-left: 16px;
      margin-top: 4px;
    }

    .node-icon {
      font-size: 12px;
      width: 16px;
      text-align: center;
      font-weight: bold;
    }

    .node-label {
      flex: 1;
      white-space: normal;
      word-wrap: break-word;
      overflow-wrap: break-word;
      font-weight: 400;
      line-height: 1.4;
    }

    .node-count {
      color: #858585;
      font-size: 12px;
      background: rgba(133, 133, 133, 0.2);
      padding: 2px 6px;
      border-radius: 10px;
    }

    .level-2 {
      padding-left: 14px;
    }

    .level-3 {
      padding-left: 28px;
    }

    .level-4 {
      padding-left: 42px;
    }

    .header-main {
      font-weight: 600;
      font-size: 15px;
      background: rgba(56, 131, 230, 0.15);
      border: 1px solid rgba(56, 131, 230, 0.3);
      
      .node-label {
        font-weight: 600;
      }
    }

    .header-db {
      font-weight: 500;
      background: rgba(40, 167, 69, 0.15);
      border: 1px solid rgba(40, 167, 69, 0.3);
      
      .node-label {
        font-weight: 500;
      }
    }

    .header-tables {
      font-weight: 500;
      background: rgba(255, 193, 7, 0.15);
      border: 1px solid rgba(255, 193, 7, 0.3);
      
      .node-label {
        font-weight: 500;
      }
    }

    .table-item {
      &:hover {
        background: #2a2d2e;
      }

      &.selected {
        background: #094771;
        font-weight: 500;
      }
    }

    .new-query-item {
      color: #4ec9b0;
      font-weight: 500;
      background: rgba(23, 162, 184, 0.15);
      border: 1px solid rgba(23, 162, 184, 0.3);

      &:hover {
        background: #2a2d2e;
      }

      &.selected {
        background: #094771;
      }
    }
  `]
})
export class DynamicTableTreeComponent implements OnInit {
  private allowedTables = [
    'rg_tipo_viaje',
    'tipo_cambio_sbs_contable',
    'tipo_cambio_sbs',
    'rg_fondo_fijo',
    'rg_libro_caja',
    'rg_tipo_gasto',
    'rg_tipo_comprobante',
    'rg_moneda_cabecera',
    'rg_moneda_detalle',
    'rg_monedas',
    'rg_destino',
    'rg_concepto_cuenta_mayor',
  ];

  // User-friendly display names for common tables
  private tableDisplayNames: { [key: string]: string } = {
    'rg_tipo_viaje': 'Tipos de Viaje',
    'tipo_cambio_sbs_contable': 'Tipo de Cambio SBS Contable',
    'tipo_cambio_sbs': 'Tipo de Cambio SBS',
    'rg_fondo_fijo': 'Fondo Fijo',
    'rg_libro_caja': 'Libro de Caja',
    'rg_tipo_gasto': 'Tipos de Gasto',
    'rg_tipo_comprobante': 'Tipos de Comprobante',
    'rg_moneda_cabecera': 'Moneda Cabecera',
    'rg_moneda_detalle': 'Moneda Detalle',
    'rg_monedas': 'Monedas',
    'rg_destino': 'Destinos',
    'rg_concepto_cuenta_mayor': 'Conceptos de Cuenta Mayor',
  };

  @Input() set tables(value: string[]) {
    // Filter tables to only show the allowed ones
    this._tables = value.filter(table => this.allowedTables.includes(table));
  }

  get tables(): string[] {
    return this._tables;
  }

  private _tables: string[] = [];

  @Output() nodeSelected = new EventEmitter<TreeNodeEvent>();
  @Output() editObject = new EventEmitter<EditObjectEvent>();

  isExpanded = true;
  isDatabaseExpanded = true;
  isTablesExpanded = true;

  selectedType: string | null = null;
  selectedData: any = null;

  constructor(private apiService: DynamicCrudApiService) { }

  ngOnInit(): void { }

  toggleExpand(): void {
    this.isExpanded = !this.isExpanded;
  }

  toggleDatabase(): void {
    this.isDatabaseExpanded = !this.isDatabaseExpanded;
  }

  toggleTables(): void {
    this.isTablesExpanded = !this.isTablesExpanded;
  }

  selectTable(table: string, event: Event): void {
    event.stopPropagation();
    this.selectedType = 'table';
    this.selectedData = table;
    this.nodeSelected.emit({
      type: NodeType.TABLE,
      data: { tableName: table }
    });
  }

  selectNewQuery(event: Event): void {
    event.stopPropagation();
    this.selectedType = 'new-query';
    this.selectedData = null;
    this.nodeSelected.emit({
      type: NodeType.NEW_QUERY,
      data: null
    });
  }

  /**
   * Get user-friendly display name for a table
   * @param tableName The technical table name
   * @returns User-friendly display name
   */
  getTableDisplayName(tableName: string): string {
    return this.tableDisplayNames[tableName] || tableName;
  }
}