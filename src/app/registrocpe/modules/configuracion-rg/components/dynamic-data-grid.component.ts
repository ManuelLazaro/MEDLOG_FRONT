import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { ColumnMetadata } from '../models/dynamic-crud.models';

@Component({
  selector: 'app-dynamic-data-grid',
  standalone: true,
  imports: [CommonModule, FormsModule, ScrollingModule],
  template: `
    <div class="data-grid-container" *ngIf="data && data.length > 0">
      <!-- Header Fijo -->
      <div class="grid-header">
        <table class="data-grid-table">
          <thead>
            <tr>
              <th class="col-actions">Acciones</th>
              <th *ngFor="let col of columns" [style.width.px]="getColumnWidth(col)">
                {{ col['displayName'] || col.name }}
              </th>
            </tr>
          </thead>
        </table>
      </div>

      <!-- Virtual Scroll Body -->
      <cdk-virtual-scroll-viewport
        class="grid-viewport"
        [itemSize]="32"
        [minBufferPx]="320"
        [maxBufferPx]="640">

        <table class="data-grid-table">
          <tbody>
            <tr *cdkVirtualFor="let row of data; let i = index"
                [class.selected]="selectedRow === i"
                (click)="selectRow(i)"
                class="grid-row">
              <td class="col-actions">
                <button class="btn-action"
                        (click)="onEdit(row, $event)"
                        title="Editar">
                  ✏️
                </button>
                <button class="btn-action btn-danger"
                        (click)="onDelete(row, $event)"
                        title="Eliminar">
                  🗑️
                </button>
              </td>
              <td *ngFor="let col of columns"
                  [title]="formatValue(row[col.name])"
                  [style.width.px]="getColumnWidth(col)">
                {{ formatValue(row[col.name]) }}
              </td>
            </tr>
          </tbody>
        </table>
      </cdk-virtual-scroll-viewport>

      <div class="grid-footer">
        <span>📊 Total de registros: <strong>{{ totalCount }}</strong></span>
        <span>👁️ Mostrando: <strong>{{ data.length }}</strong></span>
        <span class="info-virtual">⚡ Virtual Scroll activado</span>
      </div>
    </div>

    <div *ngIf="!data || data.length === 0" class="empty-state">
      <p>📭 No hay datos para mostrar</p>
      <p class="hint">Selecciona una tabla o haz clic en "Cargar Tablas"</p>
    </div>
  `,
  styles: [`
    .data-grid-container {
      display: flex;
      flex-direction: column;
      height: 100%;
      background: #1e1e1e;
    }

    .grid-header {
      background: #2d2d30;
      border-bottom: 2px solid #007acc;
      overflow: hidden;
    }

    .grid-viewport {
      flex: 1;
      background: #1e1e1e;
    }

    .data-grid-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12px;
      color: #d4d4d4;
      table-layout: fixed;

      thead {
        th {
          padding: 8px 12px;
          text-align: left;
          font-weight: 600;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          background: #2d2d30;
        }
      }

      tbody {
        .grid-row {
          height: 32px;
          cursor: pointer;
          transition: background 0.15s;

          &:hover {
            background: #2a2d2e;
          }

          &.selected {
            background: #094771;
          }

          &:nth-child(even) {
            background: #252526;
          }

          &:nth-child(even):hover {
            background: #2a2d2e;
          }
        }

        td {
          padding: 6px 12px;
          border-bottom: 1px solid #3f3f46;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
      }
    }

    .col-actions {
      width: 100px !important;
      min-width: 100px;
      max-width: 100px;
      text-align: center;
      white-space: nowrap;
    }

    .btn-action {
      background: transparent;
      border: 1px solid #555;
      color: #d4d4d4;
      padding: 2px 8px;
      margin: 0 2px;
      cursor: pointer;
      font-size: 14px;
      transition: all 0.15s;

      &:hover {
        background: #3e3e42;
        border-color: #007acc;
      }

      &.btn-danger:hover {
        background: #5a1d1d;
        border-color: #d13438;
      }
    }

    .grid-footer {
      background: #2d2d30;
      padding: 8px 12px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-top: 1px solid #3f3f46;
      font-size: 11px;
      color: #969696;
      gap: 16px;

      strong {
        color: #d4d4d4;
        font-weight: 600;
      }

      .info-virtual {
        color: #4ec9b0;
        margin-left: auto;
      }
    }

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 100%;
      color: #969696;
      font-size: 14px;

      p {
        margin: 8px 0;
      }

      .hint {
        font-size: 12px;
        color: #656565;
      }
    }

    /* Estilos para el scrollbar del virtual scroll */
    ::ng-deep .cdk-virtual-scroll-content-wrapper {
      width: 100%;
    }

    ::ng-deep .grid-viewport .cdk-virtual-scroll-viewport {
      scrollbar-width: thin;
      scrollbar-color: #555 #1e1e1e;
    }

    ::ng-deep .grid-viewport::-webkit-scrollbar {
      width: 12px;
      height: 12px;
    }

    ::ng-deep .grid-viewport::-webkit-scrollbar-track {
      background: #1e1e1e;
    }

    ::ng-deep .grid-viewport::-webkit-scrollbar-thumb {
      background: #555;
      border-radius: 6px;
    }

    ::ng-deep .grid-viewport::-webkit-scrollbar-thumb:hover {
      background: #666;
    }
  `]
})
export class DynamicDataGridComponent {
  @Input() data: any[] = [];
  @Input() columns: ColumnMetadata[] = [];
  @Input() totalCount: number = 0;

  @Output() edit = new EventEmitter<any>();
  @Output() delete = new EventEmitter<any>();

  selectedRow: number | null = null;

  selectRow(index: number): void {
    this.selectedRow = index;
  }

  onEdit(row: any, event: Event): void {
    event.stopPropagation();
    this.edit.emit(row);
  }

  onDelete(row: any, event: Event): void {
    event.stopPropagation();
    this.delete.emit(row);
  }

  formatValue(value: any): string {
    if (value === null || value === undefined) {
      return 'NULL';
    }
    if (typeof value === 'boolean') {
      return value ? 'Sí' : 'No';
    }
    if (value instanceof Date) {
      return value.toLocaleString();
    }
    if (typeof value === 'object') {
      return JSON.stringify(value);
    }
    const str = String(value);
    // Truncar valores muy largos para mejor performance
    return str.length > 100 ? str.substring(0, 100) + '...' : str;
  }

  getColumnWidth(col: ColumnMetadata): number {
    // Calcular ancho basado en tipo de dato
    const baseWidth = 150;

    switch (col.dataType.toLowerCase()) {
      case 'int':
      case 'smallint':
      case 'tinyint':
      case 'bigint':
        return 80;

      case 'bit':
      case 'boolean':
        return 60;

      case 'decimal':
      case 'numeric':
      case 'float':
      case 'money':
        return 100;

      case 'date':
        return 110;

      case 'datetime':
      case 'datetime2':
      case 'timestamp':
        return 160;

      case 'varchar':
      case 'nvarchar':
      case 'char':
      case 'nchar':
        // Ancho basado en columnSize, con límites
        const textWidth = Math.min(Math.max(col.columnSize * 8, 100), 400);
        return textWidth;

      case 'text':
      case 'ntext':
        return 300;

      case 'uniqueidentifier':
        return 280;

      default:
        return baseWidth;
    }
  }
}

