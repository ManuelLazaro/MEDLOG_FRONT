import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DynamicCrudApiService } from '../services/dynamic-crud-api.service';
import { DynamicMessageService } from '../services/dynamic-message.service';
import { ScrollingModule } from '@angular/cdk/scrolling';

interface QueryHistory {
  query: string;
  timestamp: Date;
  success: boolean;
  rowCount?: number;
}

interface QueryMessage {
  type: 'success' | 'error' | 'info' | 'warning';
  text: string;
  timestamp: Date;
}

@Component({
  selector: 'app-query-editor',
  standalone: true,
  imports: [CommonModule, FormsModule, ScrollingModule],
  template: `
    <div class="query-editor-container">
      <!-- Toolbar -->
      <div class="editor-toolbar">
        <button class="btn-primary" (click)="executeQuery()" [disabled]="executing || !query.trim()">
          {{ executing ? '⏳ Ejecutando...' : '▶️ Ejecutar (F5)' }}
        </button>
        <button class="btn-secondary" (click)="validateQuery()" [disabled]="validating || !query.trim()">
          ✓ Validar
        </button>
        <button class="btn-secondary" (click)="clearQuery()">
          🗑️ Limpiar
        </button>

        <div class="toolbar-separator"></div>

        <div class="templates-dropdown">
          <button class="btn-secondary dropdown-toggle">📝 Templates ▼</button>
          <div class="dropdown-menu">
            <button (click)="loadTemplate('select-all')">SELECT básico</button>
            <button (click)="loadTemplate('insert')">INSERT</button>
            <button (click)="loadTemplate('update')">UPDATE</button>
            <button (click)="loadTemplate('delete')">DELETE</button>
            <button (click)="loadTemplate('join')">JOIN</button>
          </div>
        </div>
      </div>

      <!-- SQL Editor -->
      <div class="editor-area">
        <textarea
          [(ngModel)]="query"
          class="sql-editor"
          placeholder="-- Escribe tu query SQL aquí&#10;-- Presiona F5 para ejecutar&#10;&#10;SELECT * FROM rg_gastos WHERE..."
          spellcheck="false"
          (keydown.f5)="executeQuery(); $event.preventDefault()">
        </textarea>
      </div>

      <!-- Results Container -->
      <div class="results-container">
        <div class="results-tabs">
          <button class="tab"
                  [class.active]="activeTab === 'results'"
                  (click)="activeTab = 'results'"
                  *ngIf="results.length > 0">
            📊 Resultados ({{ results.length }})
          </button>
          <button class="tab"
                  [class.active]="activeTab === 'messages'"
                  (click)="activeTab = 'messages'">
            💬 Mensajes ({{ messages.length }})
          </button>
          <button class="tab"
                  [class.active]="activeTab === 'history'"
                  (click)="activeTab = 'history'">
            📜 Historial ({{ queryHistory.length }})
          </button>
        </div>

        <!-- Results Panel -->
        <div class="results-panel" *ngIf="activeTab === 'results' && results.length > 0">
          <!-- Header Fijo -->
          <div class="grid-header">
            <table class="results-table">
              <thead>
                <tr>
                  <th *ngFor="let col of columns">{{ col }}</th>
                </tr>
              </thead>
            </table>
          </div>

          <!-- Virtual Scroll Body -->
          <cdk-virtual-scroll-viewport class="grid-viewport" [itemSize]="32">
            <table class="results-table">
              <tbody>
                <tr *cdkVirtualFor="let record of results" class="data-row">
                  <td *ngFor="let col of columns" [title]="formatValue(record[col])">
                    {{ formatValue(record[col]) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </cdk-virtual-scroll-viewport>

          <div class="results-footer">
            <span>{{ successMessage }}</span>
          </div>
        </div>

        <!-- Messages Panel -->
        <div class="messages-panel" *ngIf="activeTab === 'messages'">
          <div class="message"
               *ngFor="let msg of messages"
               [class]="'message-' + msg.type">
            <span class="timestamp">{{ msg.timestamp | date:'HH:mm:ss' }}</span>
            <span class="text">{{ msg.text }}</span>
          </div>

          <div class="message message-error" *ngIf="errorMessage">
            <span class="icon">❌</span>
            <span class="text">{{ errorMessage }}</span>
          </div>

          <div class="empty-messages" *ngIf="messages.length === 0 && !errorMessage">
            <p>💬 No hay mensajes</p>
          </div>
        </div>

        <!-- History Panel -->
        <div class="history-panel" *ngIf="activeTab === 'history'">
          <div class="history-item"
               *ngFor="let item of queryHistory"
               [class.success]="item.success"
               [class.error]="!item.success"
               (click)="loadFromHistory(item)">
            <div class="history-header">
              <span class="history-icon">{{ item.success ? '✓' : '✗' }}</span>
              <span class="history-time">{{ item.timestamp | date:'dd/MM/yyyy HH:mm:ss' }}</span>
              <span class="history-count" *ngIf="item.rowCount !== undefined">
                {{ item.rowCount }} filas
              </span>
            </div>
            <div class="history-query">{{ item.query }}</div>
          </div>

          <div class="empty-history" *ngIf="queryHistory.length === 0">
            <p>📜 No hay historial de queries</p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .query-editor-container {
      display: flex;
      flex-direction: column;
      height: 100%;
      background: #1e1e1e;
      color: #d4d4d4;
    }

    .editor-toolbar {
      background: #2d2d30;
      padding: 8px 12px;
      border-bottom: 1px solid #3f3f46;
      display: flex;
      gap: 8px;
      align-items: center;

      .toolbar-separator {
        width: 1px;
        height: 24px;
        background: #3f3f46;
        margin: 0 8px;
      }

      .btn-primary, .btn-secondary {
        padding: 6px 12px;
        font-size: 12px;
        cursor: pointer;
        transition: all 0.15s;
        border: 1px solid #555;

        &:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
      }

      .btn-primary {
        background: #0e639c;
        border-color: #007acc;
        color: white;

        &:hover:not(:disabled) {
          background: #1177bb;
        }
      }

      .btn-secondary {
        background: transparent;
        color: #d4d4d4;

        &:hover:not(:disabled) {
          background: #3e3e42;
          border-color: #007acc;
        }
      }

      .templates-dropdown {
        position: relative;

        &:hover .dropdown-menu {
          display: block;
        }

        .dropdown-toggle {
          background: transparent;
          border: 1px solid #555;
          color: #d4d4d4;
          padding: 6px 12px;
          font-size: 12px;
          cursor: pointer;

          &:hover {
            background: #3e3e42;
          }
        }

        .dropdown-menu {
          display: none;
          position: absolute;
          top: 100%;
          left: 0;
          background: #2d2d30;
          border: 1px solid #3f3f46;
          margin-top: 4px;
          min-width: 150px;
          z-index: 1000;

          button {
            display: block;
            width: 100%;
            background: transparent;
            border: none;
            color: #d4d4d4;
            padding: 8px 12px;
            text-align: left;
            font-size: 12px;
            cursor: pointer;

            &:hover {
              background: #3e3e42;
            }
          }
        }
      }
    }

    .editor-area {
      flex: 1;
      min-height: 200px;
      padding: 12px;

      .sql-editor {
        width: 100%;
        height: 100%;
        background: #1e1e1e;
        color: #d4d4d4;
        border: 1px solid #3f3f46;
        padding: 12px;
        font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
        font-size: 14px;
        line-height: 1.5;
        resize: none;

        &:focus {
          outline: none;
          border-color: #007acc;
        }
      }
    }

    .results-container {
      flex: 1;
      display: flex;
      flex-direction: column;
      border-top: 1px solid #3f3f46;
      overflow: hidden;
    }

    .results-tabs {
      background: #2d2d30;
      display: flex;
      border-bottom: 1px solid #3f3f46;

      .tab {
        background: #2d2d30;
        border: none;
        color: #969696;
        padding: 8px 16px;
        cursor: pointer;
        border-right: 1px solid #3f3f46;
        font-size: 12px;

        &:hover {
          background: #383838;
        }

        &.active {
          background: #1e1e1e;
          color: #d4d4d4;
          border-bottom: 2px solid #007acc;
        }
      }
    }

    .results-panel {
      flex: 1;
      display: flex;
      flex-direction: column;
      overflow: hidden;

      .grid-header {
        background: #2d2d30;
        border-bottom: 2px solid #007acc;
      }

      .grid-viewport {
        flex: 1;
      }

      .results-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 12px;
        table-layout: fixed;

        thead {
          th {
            padding: 8px 12px;
            text-align: left;
            font-weight: 600;
            background: #2d2d30;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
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

      .results-footer {
        background: #2d2d30;
        padding: 8px 12px;
        border-top: 1px solid #3f3f46;
        font-size: 11px;
        color: #969696;
      }
    }

    .messages-panel, .history-panel {
      flex: 1;
      overflow-y: auto;
      padding: 12px;
    }

    .messages-panel {
      font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
      font-size: 12px;

      .message {
        padding: 6px 0;
        display: flex;
        gap: 12px;

        .timestamp {
          color: #858585;
          min-width: 70px;
        }

        .text {
          flex: 1;
        }

        &.message-success { color: #4ec9b0; }
        &.message-error { color: #f48771; }
        &.message-info { color: #9cdcfe; }
        &.message-warning { color: #ffc700; }
      }

      .empty-messages {
        text-align: center;
        color: #969696;
        padding: 32px;
      }
    }

    .history-panel {
      .history-item {
        background: #252526;
        border: 1px solid #3f3f46;
        border-radius: 4px;
        padding: 8px 12px;
        margin-bottom: 8px;
        cursor: pointer;
        transition: all 0.15s;

        &:hover {
          background: #2a2d2e;
          border-color: #007acc;
        }

        &.success {
          border-left: 3px solid #4ec9b0;
        }

        &.error {
          border-left: 3px solid #f48771;
        }

        .history-header {
          display: flex;
          gap: 8px;
          align-items: center;
          margin-bottom: 4px;
          font-size: 11px;

          .history-icon {
            font-weight: bold;
          }

          .history-time {
            color: #969696;
          }

          .history-count {
            margin-left: auto;
            color: #4ec9b0;
          }
        }

        .history-query {
          font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
          font-size: 12px;
          color: #d4d4d4;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
      }

      .empty-history {
        text-align: center;
        color: #969696;
        padding: 32px;
      }
    }
  `]
})
export class QueryEditorComponent implements OnInit {
  query: string = '';
  executing = false;
  validating = false;

  results: Record<string, any>[] = [];
  columns: string[] = [];
  affectedRows: number = 0;
  errorMessage: string | null = null;
  successMessage: string | null = null;

  queryHistory: QueryHistory[] = [];
  messages: QueryMessage[] = [];
  activeTab: 'results' | 'messages' | 'history' = 'messages';

  constructor(
    private apiService: DynamicCrudApiService,
    private messageService: DynamicMessageService
  ) {}

  ngOnInit(): void {
    this.loadQueryHistory();
    this.addMessage('info', 'Editor de SQL inicializado. Escribe tu query y presiona Ejecutar (F5).');
  }

  executeQuery(): void {
    if (!this.query.trim()) {
      this.addMessage('error', 'La query no puede estar vacía');
      return;
    }

    this.executing = true;
    this.errorMessage = null;
    this.successMessage = null;
    this.results = [];

    const trimmedQuery = this.query.trim().toUpperCase();
    const isSelect = trimmedQuery.startsWith('SELECT');

    if (isSelect) {
      this.executeSelect();
    } else {
      this.executeUpdate();
    }
  }

  private executeSelect(): void {
    this.apiService.executeSelectQuery(this.query).subscribe({
      next: (response) => {
        if (response.success) {
          this.results = response.records || [];
          this.columns = this.results.length > 0 ? Object.keys(this.results[0]) : [];
          this.activeTab = 'results';
          this.successMessage = `(${response.count} filas retornadas)`;
          this.addMessage('success', `Query ejecutada: ${response.count} filas`);
          this.addToHistory(this.query, true, response.count);
          this.messageService.success(`${response.count} registros retornados`);
        } else {
          this.errorMessage = response.error || 'Error desconocido';
          this.addMessage('error', this.errorMessage);
          this.messageService.error(this.errorMessage);
        }
        this.executing = false;
      },
      error: (err) => {
        this.errorMessage = err.error?.error || err.message || 'Error desconocido';
        this.addMessage('error', "");
        this.messageService.error("");
        this.executing = false;
        this.addToHistory(this.query, false);
      }
    });
  }

  private executeUpdate(): void {
    this.apiService.executeUpdateQuery(this.query).subscribe({
      next: (response) => {
        if (response.success) {
          this.affectedRows = response.affectedRows;
          this.activeTab = 'messages';
          this.successMessage = `(${this.affectedRows} fila(s) afectada(s))`;
          this.addMessage('success', `Query ejecutada: ${this.affectedRows} filas afectadas`);
          this.addToHistory(this.query, true, this.affectedRows);
          this.messageService.success(`${this.affectedRows} filas afectadas`);
        } else {
          this.errorMessage = response.error || 'Error desconocido';
          this.addMessage('error', this.errorMessage);
          this.messageService.error(this.errorMessage);
        }
        this.executing = false;
      },
      error: (err) => {
        this.errorMessage = err.error?.error || err.message || 'Error desconocido';
        this.addMessage('error', "");
        this.messageService.error("");
        this.executing = false;
        this.addToHistory(this.query, false);
      }
    });
  }

  validateQuery(): void {
    if (!this.query.trim()) {
      this.addMessage('error', 'La query no puede estar vacía');
      return;
    }

    this.validating = true;

    this.apiService.validateQuery(this.query).subscribe({
      next: (response) => {
        if (response.valid) {
          this.addMessage('success', '✓ Query válida');
          this.messageService.success('Query válida');
        } else {
          this.addMessage('error', `✗ Query inválida: ${response.error}`);
          this.messageService.error('Query inválida');
        }
        this.validating = false;
      },
      error: (err) => {
        this.addMessage('error', `Error validando: ${err.message}`);
        this.messageService.error('Error al validar');
        this.validating = false;
      }
    });
  }

  clearQuery(): void {
    this.query = '';
    this.results = [];
    this.errorMessage = null;
    this.successMessage = null;
  }

  loadTemplate(template: string): void {
    const templates: Record<string, string> = {
      'select-all': 'SELECT * FROM rg_gastos\nWHERE fecha >= \'2025-01-01\'\nORDER BY fecha DESC',
      'insert': 'INSERT INTO rg_categorias (nombre, descripcion, activo)\nVALUES (\'Nueva Categoría\', \'Descripción\', 1)',
      'update': 'UPDATE rg_gastos\nSET aprobado = 1\nWHERE id = ?',
      'delete': 'DELETE FROM rg_gastos\nWHERE id = ?',
      'join': 'SELECT g.*, u.nombre as usuario_nombre\nFROM rg_gastos g\nINNER JOIN rg_usuarios u ON g.usuario_id = u.id'
    };

    this.query = templates[template] || '';
    this.addMessage('info', `Template "${template}" cargado`);
  }

  loadFromHistory(item: QueryHistory): void {
    this.query = item.query;
    this.addMessage('info', 'Query cargada desde historial');
  }

  formatValue(value: any): string {
    if (value === null || value === undefined) return 'NULL';
    if (typeof value === 'boolean') return value ? 'Sí' : 'No';
    if (typeof value === 'number') return value.toLocaleString();
    const str = String(value);
    return str.length > 100 ? str.substring(0, 100) + '...' : str;
  }

  private addMessage(type: 'success' | 'error' | 'info' | 'warning', text: string): void {
    this.messages.push({ type, text, timestamp: new Date() });

    // Mantener solo últimos 100 mensajes
    if (this.messages.length > 100) {
      this.messages = this.messages.slice(-100);
    }
  }

  private addToHistory(query: string, success: boolean, rowCount?: number): void {
    this.queryHistory.unshift({ query, success, rowCount, timestamp: new Date() });

    // Mantener solo últimas 50
    if (this.queryHistory.length > 50) {
      this.queryHistory = this.queryHistory.slice(0, 50);
    }

    this.saveQueryHistory();
  }

  private loadQueryHistory(): void {
    const stored = localStorage.getItem('query-history-rg');
    if (stored) {
      try {
        this.queryHistory = JSON.parse(stored);
      } catch (e) {
        console.error('Error loading query history', e);
      }
    }
  }

  private saveQueryHistory(): void {
    localStorage.setItem('query-history-rg', JSON.stringify(this.queryHistory));
  }
}

