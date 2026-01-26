import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DynamicCrudApiService } from '../services/dynamic-crud-api.service';
import { DynamicMessageService } from '../services/dynamic-message.service';
import { DynamicDataGridComponent } from './dynamic-data-grid.component';
import { TableMetadata, ColumnMetadata } from '../models/dynamic-crud.models';

@Component({
  selector: 'app-dynamic-table-content',
  standalone: true,
  imports: [CommonModule, FormsModule, DynamicDataGridComponent],
  template: `
    <div class="table-content" *ngIf="currentTable">
      <!-- Toolbar -->
      <div class="content-toolbar">
        <div class="toolbar-left">
          <button class="btn-toolbar" (click)="loadData()">
            🔄 Recargar
          </button>
          <button class="btn-toolbar btn-primary" (click)="openNewDialog()">
            ➕ Nuevo Registro
          </button>
          <button class="btn-toolbar" (click)="openSearchDialog()">
            🔍 Buscar
          </button>
        </div>
        <div class="toolbar-right">
          <span class="table-name">📋 {{ currentTable }}</span>
        </div>
      </div>

      <div class="content-body">
        <app-dynamic-data-grid
          [data]="tableData"
          [columns]="enrichedColumns"
          [totalCount]="totalCount"
          (edit)="onEdit($event)"
          (delete)="onDelete($event)">
        </app-dynamic-data-grid>
      </div>

      <!-- Dialogs -->
      <div *ngIf="showNewDialog" class="dialog-overlay" (click)="closeDialogs()">
        <div class="dialog" (click)="$event.stopPropagation()">
          <div class="dialog-header">
            <h3>➕ Nuevo Registro - {{ currentTable }}</h3>
            <button class="btn-close" (click)="closeDialogs()">✖</button>
          </div>
          <div class="dialog-body">
            <form>
              <div *ngFor="let col of getSortedColumns(metadata?.columns || [])" class="form-group">
                <label>
                  {{ getColumnDisplayName(col.name) }}
                  <span *ngIf="!col.nullable" class="required">*</span>
                </label>
                <input
                  *ngIf="!col.autoIncrement && !isSpecialColumnType(col.dataType)"
                  type="{{ getInputType(col.dataType) }}"
                  [(ngModel)]="newRecord[col.name]"
                  [name]="col.name"
                  [required]="!col.nullable"
                  [placeholder]="getColumnPlaceholder(col.name)"
                  class="form-control">
                <textarea
                  *ngIf="!col.autoIncrement && isSpecialColumnType(col.dataType)"
                  [(ngModel)]="newRecord[col.name]"
                  [name]="col.name"
                  [required]="!col.nullable"
                  [placeholder]="getColumnPlaceholder(col.name)"
                  class="form-control"
                  rows="3">
                </textarea>
                <input
                  *ngIf="col.autoIncrement"
                  type="text"
                  [value]="'Auto-generado'"
                  disabled
                  class="form-control">
              </div>
            </form>
          </div>
          <div class="dialog-footer">
            <button class="btn btn-secondary" (click)="closeDialogs()">Cancelar</button>
            <button class="btn btn-primary" (click)="createRecord()">Guardar</button>
          </div>
        </div>
      </div>

      <div *ngIf="showEditDialog" class="dialog-overlay" (click)="closeDialogs()">
        <div class="dialog" (click)="$event.stopPropagation()">
          <div class="dialog-header">
            <h3>✏️ Editar Registro - {{ currentTable }}</h3>
            <button class="btn-close" (click)="closeDialogs()">✖</button>
          </div>
          <div class="dialog-body">
            <form>
              <div *ngFor="let col of getSortedColumns(metadata?.columns || [])" class="form-group">
                <label>
                  {{ getColumnDisplayName(col.name) }}
                  <span *ngIf="!col.nullable" class="required">*</span>
                </label>
                <input
                  *ngIf="!isSpecialColumnType(col.dataType)"
                  type="{{ getInputType(col.dataType) }}"
                  [(ngModel)]="editRecord[col.name]"
                  [name]="col.name"
                  [required]="!col.nullable"
                  [disabled]="isPrimaryKey(col.name)"
                  [placeholder]="getColumnPlaceholder(col.name)"
                  class="form-control">
                <textarea
                  *ngIf="isSpecialColumnType(col.dataType)"
                  [(ngModel)]="editRecord[col.name]"
                  [name]="col.name"
                  [required]="!col.nullable"
                  [disabled]="isPrimaryKey(col.name)"
                  [placeholder]="getColumnPlaceholder(col.name)"
                  class="form-control"
                  rows="3">
                </textarea>
              </div>
            </form>
          </div>
          <div class="dialog-footer">
            <button class="btn btn-secondary" (click)="closeDialogs()">Cancelar</button>
            <button class="btn btn-primary" (click)="updateRecord()">Actualizar</button>
          </div>
        </div>
      </div>

      <div *ngIf="showSearchDialog" class="dialog-overlay" (click)="closeDialogs()">
        <div class="dialog dialog-small" (click)="$event.stopPropagation()">
          <div class="dialog-header">
            <h3>🔍 Buscar en {{ currentTable }}</h3>
            <button class="btn-close" (click)="closeDialogs()">✖</button>
          </div>
          <div class="dialog-body">
            <div class="form-group">
              <label>Término de búsqueda</label>
              <input
                type="text"
                [(ngModel)]="searchTerm"
                placeholder="Ingresa el texto a buscar..."
                class="form-control"
                (keyup.enter)="search()">
            </div>
          </div>
          <div class="dialog-footer">
            <button class="btn btn-secondary" (click)="closeDialogs()">Cancelar</button>
            <button class="btn btn-primary" (click)="search()">Buscar</button>
          </div>
        </div>
      </div>
    </div>

    <div *ngIf="!currentTable" class="empty-content">
      <p>📋 Selecciona una tabla del explorador para comenzar</p>
    </div>
  `,
  styles: [`
    .table-content {
      display: flex;
      flex-direction: column;
      height: 100%;
      background: #1e1e1e;
    }

    .content-toolbar {
      background: #2d2d30;
      height: 36px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 12px;
      border-bottom: 1px solid #3f3f46;
      gap: 8px;
    }

    .toolbar-left, .toolbar-right {
      display: flex;
      gap: 8px;
      align-items: center;
    }

    .btn-toolbar {
      background: transparent;
      border: 1px solid #555;
      color: #d4d4d4;
      padding: 4px 12px;
      cursor: pointer;
      font-size: 12px;
      transition: all 0.15s;

      &:hover {
        background: #3e3e42;
        border-color: #007acc;
      }

      &.btn-primary {
        background: #0e639c;
        border-color: #007acc;

        &:hover {
          background: #1177bb;
        }
      }
    }

    .table-name {
      color: #d4d4d4;
      font-size: 13px;
      font-weight: 600;
    }

    .content-body {
      flex: 1;
      overflow: hidden;
    }

    .empty-content {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 100%;
      color: #969696;
      font-size: 14px;
    }

    .dialog-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.7);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .dialog {
      background: #2d2d30;
      border: 1px solid #3f3f46;
      border-radius: 6px;
      width: 650px;
      max-width: 95%;
      max-height: 85vh;
      display: flex;
      flex-direction: column;
      box-shadow: 0 12px 40px rgba(0, 0, 0, 0.6);

      &.dialog-small {
        width: 450px;
      }
    }

    .dialog-header {
      background: #1e1e1e;
      padding: 16px 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid #3f3f46;

      h3 {
        margin: 0;
        color: #d4d4d4;
        font-size: 16px;
        font-weight: 600;
      }
    }

    .btn-close {
      background: transparent;
      border: none;
      color: #d4d4d4;
      font-size: 16px;
      cursor: pointer;
      padding: 0;
      width: 24px;
      height: 24px;

      &:hover {
        color: #fff;
        background: #f48771;
      }
    }

    .dialog-body {
      padding: 20px;
      overflow-y: auto;
      flex: 1;
    }

    .dialog-footer {
      padding: 16px 20px;
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      border-top: 1px solid #3f3f46;
      background: #252526;
    }

    .form-group {
      margin-bottom: 16px;

      label {
        display: block;
        color: #d4d4d4;
        font-size: 13px;
        font-weight: 500;
        margin-bottom: 6px;

        .required {
          color: #f48771;
        }
      }

      .form-control {
        width: 100%;
        background: #1e1e1e;
        border: 1px solid #3f3f46;
        color: #d4d4d4;
        padding: 8px 12px;
        font-size: 13px;
        border-radius: 4px;
        transition: border-color 0.2s;

        &:focus {
          outline: none;
          border-color: #007acc;
          box-shadow: 0 0 0 2px rgba(0, 122, 204, 0.2);
        }

        &:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
      }

      textarea.form-control {
        min-height: 80px;
        resize: vertical;
        font-family: inherit;
      }
    }

    .btn {
      padding: 8px 16px;
      font-size: 13px;
      border: 1px solid #555;
      cursor: pointer;
      transition: all 0.2s;
      border-radius: 4px;
      font-weight: 500;

      &.btn-secondary {
        background: transparent;
        color: #d4d4d4;

        &:hover {
          background: #3e3e42;
          border-color: #666;
        }
      }

      &.btn-primary {
        background: #0e639c;
        border-color: #007acc;
        color: white;

        &:hover {
          background: #1177bb;
          border-color: #0088ff;
        }
      }
    }
  `]
})
export class DynamicTableContentComponent implements OnChanges {
  @Input() currentTable: string | null = null;
  @Input() metadata: TableMetadata | null = null;

  // User-friendly display names for columns in specific tables
  private columnDisplayNames: { [key: string]: string } = {
    // Campos comunes
    'id': 'ID',
    'codigo': 'Código',
    'descripcion': 'Descripción',
    'activo': 'Activo',
    'nombre': 'Nombre',
    'monto': 'Monto',
    'saldo_actual': 'Saldo Actual',
    'fecha': 'Fecha',
    'fecha_creacion': 'Fecha de Creación',
    'fecha_actualizacion': 'Fecha de Actualización',
    // Tipo de cambio
    'moneda_origen': 'Moneda Origen',
    'moneda_destino': 'Moneda Destino',
    'tipo_cambio': 'Tipo de Cambio',
    'fuente': 'Fuente',
    // Agrega más traducciones según tus tablas
    'created_at': 'Creado el',
    'updated_at': 'Actualizado el',
    'deleted_at': 'Eliminado el',
    'usuario_id': 'ID Usuario',
    'empresa_id': 'ID Empresa',
    'estado': 'Estado',
    'observaciones': 'Observaciones',
    'comentarios': 'Comentarios'
  };

  // Column placeholders for better UX
  private columnPlaceholders: { [key: string]: string } = {
    'codigo': 'Ingrese el código',
    'descripcion': 'Ingrese la descripción',
    'nombre': 'Ingrese el nombre',
    'monto': 'Ingrese el monto',
    'saldo_actual': 'Saldo actual',
    'fecha': 'Seleccione la fecha',
    'moneda_origen': 'Ej: USD',
    'moneda_destino': 'Ej: PEN',
    'tipo_cambio': 'Ingrese el tipo de cambio',
    'fuente': 'Ingrese la fuente',
    'observaciones': 'Ingrese observaciones adicionales',
    'comentarios': 'Ingrese comentarios'
  };

  tableData: any[] = [];
  totalCount: number = 0;

  showNewDialog = false;
  showEditDialog = false;
  showSearchDialog = false;

  newRecord: any = {};
  editRecord: any = {};
  searchTerm: string = '';

  // Columnas enriquecidas con nombres amigables
  enrichedColumns: ColumnMetadata[] = [];

  constructor(
    private apiService: DynamicCrudApiService,
    private messageService: DynamicMessageService
  ) { }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['currentTable'] && this.currentTable) {
      this.loadData();
    }

    if (changes['metadata'] && this.metadata) {
      this.enrichColumns();
    }
  }

  /**
   * Enriquecer las columnas con nombres amigables para mostrar en el grid
   */
  private enrichColumns(): void {
    if (!this.metadata?.columns) {
      this.enrichedColumns = [];
      return;
    }

    this.enrichedColumns = this.metadata.columns.map(col => ({
      ...col,
      displayName: this.getColumnDisplayName(col.name)
    }));
  }

  loadData(): void {
    if (!this.currentTable) return;

    this.messageService.info('Cargando registros...');

    this.apiService.getRecords(this.currentTable).subscribe({
      next: (response) => {
        this.tableData = response.records;
        this.totalCount = response.count;

        if (response.count > 1000) {
          this.messageService.success(`${response.count} registros cargados con Virtual Scroll ⚡`);
        } else {
          this.messageService.success(`${response.count} registros cargados`);
        }
      },
      error: (err) => {
        this.messageService.error(`Error al cargar datos: ${err.message}`);
        this.tableData = [];
        this.totalCount = 0;
      }
    });
  }

  isPrimaryKey(columnName: string): boolean {
    return this.metadata?.primaryKeys.includes(columnName) || false;
  }

  openNewDialog(): void {
    this.newRecord = {};
    this.showNewDialog = true;
  }

  openSearchDialog(): void {
    this.searchTerm = '';
    this.showSearchDialog = true;
  }

  closeDialogs(): void {
    this.showNewDialog = false;
    this.showEditDialog = false;
    this.showSearchDialog = false;
  }

  createRecord(): void {
    if (!this.currentTable) return;

    this.apiService.createRecord(this.currentTable, this.newRecord).subscribe({
      next: () => {
        this.messageService.success('Registro creado exitosamente');
        this.closeDialogs();
        this.loadData();
      },
      error: (err) => {
        this.messageService.error(`Error al crear registro: ${err.message}`);
      }
    });
  }

  onEdit(row: any): void {
    this.editRecord = { ...row };
    this.showEditDialog = true;
  }

  updateRecord(): void {
    if (!this.currentTable || !this.metadata) return;

    const pkValues: Record<string, any> = {};
    this.metadata.primaryKeys.forEach(pkName => {
      pkValues[pkName] = this.editRecord[pkName];
    });

    const dataToUpdate: Record<string, any> = {};
    Object.keys(this.editRecord).forEach(key => {
      if (!this.metadata!.primaryKeys.includes(key)) {
        dataToUpdate[key] = this.editRecord[key];
      }
    });

    this.apiService.updateRecord(this.currentTable, pkValues, dataToUpdate).subscribe({
      next: () => {
        this.messageService.success('Registro actualizado exitosamente');
        this.closeDialogs();
        this.loadData();
      },
      error: (err) => {
        this.messageService.error(`Error al actualizar registro: ${err.message}`);
      }
    });
  }

  onDelete(row: any): void {
    if (!this.currentTable || !this.metadata) return;

    if (!confirm('¿Estás seguro de eliminar este registro?')) {
      return;
    }

    const pkValues: Record<string, any> = {};
    this.metadata.primaryKeys.forEach(pkName => {
      pkValues[pkName] = row[pkName];
    });

    this.apiService.deleteRecord(this.currentTable, pkValues).subscribe({
      next: () => {
        this.messageService.success('Registro eliminado exitosamente');
        this.loadData();
      },
      error: (err) => {
        this.messageService.error(`Error al eliminar registro: ${err.message}`);
      }
    });
  }

  search(): void {
    if (!this.currentTable || !this.searchTerm.trim()) {
      this.loadData();
      return;
    }

    const filters: Record<string, any> = {};

    if (this.metadata && this.metadata.columns.length > 0) {
      const firstStringColumn = this.metadata.columns.find(
        col => col.dataType.includes('varchar') || col.dataType.includes('char') || col.dataType.includes('text')
      );

      if (firstStringColumn) {
        filters[firstStringColumn.name] = this.searchTerm;
      }
    }

    this.apiService.searchRecords(this.currentTable, filters).subscribe({
      next: (response) => {
        this.tableData = response.records;
        this.totalCount = response.count;
        this.messageService.success(`${response.count} resultados encontrados`);
        this.closeDialogs();
      },
      error: (err) => {
        this.messageService.error(`Error en la búsqueda: ${err.message}`);
      }
    });
  }

  /**
   * Get user-friendly display name for a column
   * @param columnName The technical column name
   * @returns User-friendly display name
   */
  getColumnDisplayName(columnName: string): string {
    // Primero buscar en el diccionario personalizado
    if (this.columnDisplayNames[columnName]) {
      return this.columnDisplayNames[columnName];
    }

    // Si no está en el diccionario, convertir snake_case a Title Case
    return this.toTitleCase(columnName);
  }

  /**
   * Convert snake_case to Title Case
   * @param str String in snake_case format
   * @returns String in Title Case format
   */
  private toTitleCase(str: string): string {
    if (!str) return '';

    return str
      .split('_')
      .map(word => {
        if (!word) return '';
        // Capitalizar la primera letra y el resto en minúsculas
        return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
      })
      .filter(word => word.length > 0) // Filtrar palabras vacías
      .join(' ');
  }

  /**
   * Get placeholder text for a column
   * @param columnName The column name
   * @returns Placeholder text
   */
  getColumnPlaceholder(columnName: string): string {
    return this.columnPlaceholders[columnName] || '';
  }

  /**
   * Check if column type requires special input (textarea)
   * @param dataType The column data type
   * @returns True if column should use textarea
   */
  isSpecialColumnType(dataType: string): boolean {
    return dataType.includes('text') || dataType.includes('description') || dataType.includes('descripcion');
  }

  /**
   * Get appropriate input type based on data type
   * @param dataType The column data type
   * @returns HTML input type
   */
  getInputType(dataType: string): string {
    if (dataType.includes('int') || dataType.includes('decimal') || dataType.includes('numeric')) {
      return 'number';
    }
    if (dataType.includes('date')) {
      return 'date';
    }
    if (dataType.includes('bool') || dataType.includes('bit')) {
      return 'checkbox';
    }
    return 'text';
  }

  /**
   * Sort columns to put primary keys first and important fields early
   * @param columns Array of column metadata
   * @returns Sorted array of columns
   */
  getSortedColumns(columns: any[]): any[] {
    const sortedColumns = [...columns];

    return sortedColumns.sort((a, b) => {
      const aIsPK = this.isPrimaryKey(a.name) ? 0 : 1;
      const bIsPK = this.isPrimaryKey(b.name) ? 0 : 1;

      if (aIsPK !== bIsPK) {
        return aIsPK - bIsPK;
      }

      return a.name.localeCompare(b.name);
    });
  }
}