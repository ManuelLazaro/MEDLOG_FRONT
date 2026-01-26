import { Component, Input, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DynamicCrudApiService } from '../services/dynamic-crud-api.service';
import { DynamicMessageService } from '../services/dynamic-message.service';
import { TableMetadata } from '../models/dynamic-crud.models';
import { ScrollingModule } from '@angular/cdk/scrolling';

@Component({
  selector: 'app-views-viewer',
  standalone: true,
  imports: [CommonModule, ScrollingModule],
  template: `
    <div class="views-container" *ngIf="viewName">
      <!-- Header -->
      <div class="views-header">
        <div class="header-left">
          <h3>👁️ Vista: {{ viewName }}</h3>
          <span class="read-only-badge">⚠️ Solo lectura</span>
        </div>
        <div class="header-actions">
          <button class="btn-secondary" (click)="loadViewData()" [disabled]="loading">
            🔄 Actualizar
          </button>
          <button class="btn-secondary" (click)="exportToCsv()" [disabled]="loading || records.length === 0">
            📥 Exportar CSV
          </button>
        </div>
      </div>

      <!-- Loading -->
      <div class="loading-container" *ngIf="loading">
        <div class="spinner"></div>
        <p>Cargando vista...</p>
      </div>

      <!-- Metadata Info -->
      <div class="metadata-panel" *ngIf="metadata && !loading">
        <h4>Información de Vista</h4>
        <div class="info-grid">
          <div class="info-item">
            <span class="label">Nombre:</span>
            <span class="value">{{ metadata.tableName }}</span>
          </div>
          <div class="info-item">
            <span class="label">Schema:</span>
            <span class="value">{{ metadata.schema }}</span>
          </div>
          <div class="info-item">
            <span class="label">Columnas:</span>
            <span class="value">{{ metadata.columns.length }}</span>
          </div>
          <div class="info-item">
            <span class="label">Registros:</span>
            <span class="value">{{ totalRecords }}</span>
          </div>
        </div>
      </div>

      <!-- Data Grid (Virtual Scroll) -->
      <div class="results-panel" *ngIf="records.length > 0 && !loading">
        <div class="results-header">
          <span class="title">Resultados</span>
          <span class="count">{{ totalRecords }} filas</span>
        </div>

        <!-- Header Fijo -->
        <div class="grid-header">
          <table class="data-table">
            <thead>
              <tr>
                <th *ngFor="let col of columns">{{ col }}</th>
              </tr>
            </thead>
          </table>
        </div>

        <!-- Virtual Scroll Body -->
        <cdk-virtual-scroll-viewport class="grid-viewport" [itemSize]="32">
          <table class="data-table">
            <tbody>
              <tr *cdkVirtualFor="let record of records" class="data-row">
                <td *ngFor="let col of columns" [title]="formatValue(record[col])">
                  {{ formatValue(record[col]) }}
                </td>
              </tr>
            </tbody>
          </table>
        </cdk-virtual-scroll-viewport>
      </div>

      <!-- Empty State -->
      <div class="empty-state" *ngIf="!loading && records.length === 0 && viewName">
        <div class="icon">👁️</div>
        <h3>Vista sin resultados</h3>
        <p>La vista "{{ viewName }}" no contiene registros</p>
      </div>
    </div>

    <div class="empty-state" *ngIf="!viewName">
      <div class="icon">👁️</div>
      <h3>Selecciona una vista</h3>
      <p>Selecciona una vista del explorador para ver sus datos</p>
    </div>
  `,
  styles: [`
    .views-container {
      display: flex;
      flex-direction: column;
      height: 100%;
      background: #1e1e1e;
      color: #d4d4d4;
    }

    .views-header {
      background: #2d2d30;
      padding: 12px 16px;
      border-bottom: 1px solid #3f3f46;
      display: flex;
      justify-content: space-between;
      align-items: center;

      .header-left {
        display: flex;
        align-items: center;
        gap: 12px;

        h3 {
          margin: 0;
          font-size: 16px;
          font-weight: 600;
        }

        .read-only-badge {
          background: #5a3d00;
          color: #ffc700;
          padding: 2px 8px;
          border-radius: 3px;
          font-size: 11px;
          font-weight: 600;
        }
      }

      .header-actions {
        display: flex;
        gap: 8px;
      }
    }

    .btn-secondary {
      background: transparent;
      border: 1px solid #555;
      color: #d4d4d4;
      padding: 6px 12px;
      font-size: 12px;
      cursor: pointer;
      transition: all 0.15s;

      &:hover:not(:disabled) {
        background: #3e3e42;
        border-color: #007acc;
      }

      &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
    }

    .loading-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      flex: 1;
      gap: 16px;

      .spinner {
        border: 4px solid #3f3f46;
        border-top: 4px solid #007acc;
        border-radius: 50%;
        width: 40px;
        height: 40px;
        animation: spin 1s linear infinite;
      }
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    .metadata-panel {
      background: #252526;
      padding: 16px;
      border-bottom: 1px solid #3f3f46;

      h4 {
        margin: 0 0 12px;
        font-size: 13px;
        color: #969696;
      }

      .info-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 12px;
      }

      .info-item {
        display: flex;
        gap: 8px;

        .label {
          color: #969696;
          font-size: 12px;
        }

        .value {
          color: #d4d4d4;
          font-size: 12px;
          font-weight: 600;
        }
      }
    }

    .results-panel {
      flex: 1;
      display: flex;
      flex-direction: column;
      overflow: hidden;

      .results-header {
        background: #2d2d30;
        padding: 8px 16px;
        border-bottom: 1px solid #3f3f46;
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 12px;

        .title {
          font-weight: 600;
        }

        .count {
          color: #969696;
        }
      }
    }

    .grid-header {
      background: #2d2d30;
      border-bottom: 2px solid #007acc;
    }

    .grid-viewport {
      flex: 1;
      background: #1e1e1e;
    }

    .data-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12px;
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
        .data-row {
          height: 32px;

          &:nth-child(even) {
            background: #252526;
          }

          &:hover {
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

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 100%;
      color: #969696;

      .icon {
        font-size: 64px;
        margin-bottom: 16px;
      }

      h3 {
        margin: 0 0 8px;
        color: #d4d4d4;
        font-size: 18px;
      }

      p {
        margin: 0;
        font-size: 14px;
      }
    }
  `]
})
export class ViewsViewerComponent implements OnInit, OnChanges {
  @Input() viewName: string = '';

  loading = false;
  metadata: TableMetadata | null = null;
  records: Record<string, any>[] = [];
  columns: string[] = [];
  totalRecords = 0;

  constructor(
    private apiService: DynamicCrudApiService,
    private messageService: DynamicMessageService
  ) {}

  ngOnInit(): void {
    if (this.viewName) {
      this.loadViewData();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['viewName'] && this.viewName) {
      this.loadViewData();
    }
  }

  loadViewData(): void {
    if (!this.viewName) return;

    this.loading = true;
    this.messageService.info('Cargando datos de la vista...');

    // Cargar metadata y datos en paralelo
    Promise.all([
      this.apiService.getViewMetadata(this.viewName).toPromise(),
      this.apiService.queryView(this.viewName).toPromise()
    ]).then(([metadata, data]) => {
      this.metadata = metadata!;
      this.records = data!.records;
      this.totalRecords = data!.count;
      this.columns = metadata!.columns.map(col => col.name);
      this.loading = false;

      if (data!.count > 1000) {
        this.messageService.success(`${data!.count} registros cargados con Virtual Scroll ⚡`);
      } else {
        this.messageService.success(`${data!.count} registros cargados`);
      }
    }).catch(error => {
      console.error('Error cargando vista', error);
      this.messageService.error(`Error: ${error.message}`);
      this.loading = false;
    });
  }

  formatValue(value: any): string {
    if (value === null || value === undefined) {
      return 'NULL';
    }
    if (typeof value === 'boolean') {
      return value ? 'Sí' : 'No';
    }
    if (typeof value === 'number') {
      return value.toLocaleString();
    }
    if (value instanceof Date) {
      return value.toLocaleString();
    }
    const str = String(value);
    return str.length > 100 ? str.substring(0, 100) + '...' : str;
  }

  exportToCsv(): void {
    const csv = this.generateCsv();
    this.downloadFile(csv, `${this.viewName}.csv`, 'text/csv');
    this.messageService.success('Vista exportada a CSV');
  }

  private generateCsv(): string {
    const header = this.columns.join(',');
    const rows = this.records.map(record =>
      this.columns.map(col => {
        const value = record[col];
        if (value === null || value === undefined) return '';
        const str = String(value);
        // Escapar comillas y comas
        return str.includes(',') || str.includes('"') ? `"${str.replace(/"/g, '""')}"` : str;
      }).join(',')
    );
    return [header, ...rows].join('\n');
  }

  private downloadFile(content: string, filename: string, mimeType: string): void {
    const blob = new Blob([content], { type: mimeType });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
  }
}

