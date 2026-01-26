import { Component, Input, OnInit, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DynamicCrudApiService } from '../services/dynamic-crud-api.service';
import { DynamicMessageService } from '../services/dynamic-message.service';
import { ObjectEditorData } from '../models/dynamic-crud.models';

@Component({
  selector: 'app-object-editor',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="editor-overlay" *ngIf="objectData">
      <div class="editor-container">
        <!-- Header -->
        <div class="editor-header">
          <div class="title">
            <span class="icon">{{ objectData.type === 'view' ? '👁️' : '⚙️' }}</span>
            <span class="name">{{ objectData.name }}</span>
            <span class="type">({{ objectData.type === 'view' ? 'Vista' : 'Stored Procedure' }})</span>
            <span class="badge-modified" *ngIf="modified">● Modificado</span>
          </div>

          <button class="btn-close" (click)="onClose()">✕</button>
        </div>

        <!-- Loading -->
        <div class="loading-container" *ngIf="loading">
          <div class="spinner"></div>
          <p>Cargando código SQL...</p>
        </div>

        <!-- Editor Body -->
        <div class="editor-body" *ngIf="!loading">
          <textarea
            [(ngModel)]="sqlCode"
            (ngModelChange)="onCodeChange()"
            class="sql-editor"
            spellcheck="false"
            placeholder="-- Código SQL...">
          </textarea>
        </div>

        <!-- Error Banner -->
        <div class="error-banner" *ngIf="error">
          <span class="icon">⚠️</span>
          <span>{{ error }}</span>
        </div>

        <!-- Footer -->
        <div class="editor-footer">
          <div class="info">
            <span>Líneas: {{ sqlCode.split('\\n').length }}</span>
            <span>|</span>
            <span>Caracteres: {{ sqlCode.length }}</span>
          </div>

          <div class="actions">
            <button class="btn-secondary"
                    (click)="validateSyntax()"
                    [disabled]="loading || saving">
              ✓ Validar
            </button>
            <button class="btn-secondary"
                    (click)="discardChanges()"
                    [disabled]="!modified || loading || saving">
              ↶ Descartar
            </button>
            <button class="btn-primary"
                    (click)="saveChanges()"
                    [disabled]="!modified || saving">
              {{ saving ? '⏳ Guardando...' : '💾 Guardar' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .editor-overlay {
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

    .editor-container {
      width: 90%;
      max-width: 1200px;
      height: 80%;
      background: #1e1e1e;
      border-radius: 8px;
      display: flex;
      flex-direction: column;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
    }

    .editor-header {
      background: #2d2d30;
      padding: 16px 20px;
      border-bottom: 1px solid #3f3f46;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-radius: 8px 8px 0 0;

      .title {
        display: flex;
        align-items: center;
        gap: 12px;
        color: #d4d4d4;

        .icon { font-size: 22px; }
        .name { font-weight: 600; font-size: 16px; }
        .type { color: #858585; font-size: 13px; }
        .badge-modified {
          color: #dcdcaa;
          font-size: 12px;
          font-weight: 600;
        }
      }

      .btn-close {
        background: none;
        border: none;
        color: #858585;
        font-size: 24px;
        cursor: pointer;
        padding: 0;
        width: 32px;
        height: 32px;
        transition: all 0.15s;

        &:hover {
          color: #d4d4d4;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 4px;
        }
      }
    }

    .loading-container {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 16px;
      color: #d4d4d4;

      .spinner {
        border: 4px solid #3f3f46;
        border-top: 4px solid #007acc;
        border-radius: 50%;
        width: 48px;
        height: 48px;
        animation: spin 1s linear infinite;
      }
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    .editor-body {
      flex: 1;
      padding: 16px;
      overflow: hidden;

      .sql-editor {
        width: 100%;
        height: 100%;
        background: #1e1e1e;
        color: #d4d4d4;
        border: 1px solid #3f3f46;
        padding: 16px;
        font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
        font-size: 14px;
        line-height: 1.6;
        resize: none;

        &:focus {
          outline: none;
          border-color: #007acc;
        }
      }
    }

    .error-banner {
      background: #5a1d1d;
      border: 1px solid #d13438;
      color: #f48771;
      padding: 12px 16px;
      display: flex;
      align-items: center;
      gap: 12px;
      font-size: 13px;

      .icon {
        font-size: 18px;
      }
    }

    .editor-footer {
      background: #2d2d30;
      padding: 12px 20px;
      border-top: 1px solid #3f3f46;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-radius: 0 0 8px 8px;

      .info {
        display: flex;
        gap: 12px;
        color: #858585;
        font-size: 12px;
      }

      .actions {
        display: flex;
        gap: 8px;

        button {
          padding: 6px 16px;
          font-size: 12px;
          border-radius: 4px;
          cursor: pointer;
          transition: all 0.15s;
          border: 1px solid #555;

          &:disabled {
            opacity: 0.5;
            cursor: not-allowed;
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

        .btn-primary {
          background: #0e639c;
          border-color: #007acc;
          color: white;

          &:hover:not(:disabled) {
            background: #1177bb;
          }
        }
      }
    }
  `]
})
export class ObjectEditorComponent implements OnInit, OnChanges {
  @Input() objectData: ObjectEditorData | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() saved = new EventEmitter<void>();

  sqlCode: string = '';
  originalCode: string = '';
  modified: boolean = false;
  loading: boolean = false;
  saving: boolean = false;
  error: string | null = null;

  constructor(
    private apiService: DynamicCrudApiService,
    private messageService: DynamicMessageService
  ) {}

  ngOnInit(): void {
    if (this.objectData) {
      this.loadDefinition();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['objectData'] && this.objectData) {
      this.loadDefinition();
    }
  }

  loadDefinition(): void {
    if (!this.objectData) return;

    this.loading = true;
    this.error = null;
    this.modified = false;

    if (this.objectData.type === 'view') {
      this.loadViewDefinition();
    } else {
      this.loadProcedureDefinition();
    }
  }

  private loadViewDefinition(): void {
    this.apiService.getViewDefinition(this.objectData!.name).subscribe({
      next: (response) => {
        this.sqlCode = response.definition;
        this.originalCode = response.definition;
        this.loading = false;
        this.messageService.info(`Vista ${this.objectData!.name} cargada`);
      },
      error: (err) => {
        this.error = `Error cargando vista: ${err.message || 'Error desconocido'}`;
        this.messageService.error(this.error);
        this.loading = false;
      }
    });
  }

  private loadProcedureDefinition(): void {
    this.apiService.getProcedureDefinition(this.objectData!.name).subscribe({
      next: (response) => {
        this.sqlCode = response.definition;
        this.originalCode = response.definition;
        this.loading = false;
        this.messageService.info(`SP ${this.objectData!.name} cargado`);
      },
      error: (err) => {
        this.error = `Error cargando SP: ${err.message || 'Error desconocido'}`;
        this.messageService.error(this.error);
        this.loading = false;
      }
    });
  }

  onCodeChange(): void {
    this.modified = this.sqlCode !== this.originalCode;
  }

  saveChanges(): void {
    if (!this.modified || !this.objectData) return;

    this.saving = true;
    this.error = null;

    let alterQuery: string;

    if (this.objectData.type === 'view') {
      // Para vistas: ALTER VIEW nombre AS [definición]
      alterQuery = `ALTER VIEW ${this.objectData.name} AS\n${this.sqlCode}`;
    } else {
      // Para SPs: ALTER PROCEDURE nombre [parámetros] AS [body]
      const body = this.extractProcedureBody(this.sqlCode);
      alterQuery = `ALTER PROCEDURE ${this.objectData.name}\n${body}`;
    }

    this.apiService.executeUpdateQuery(alterQuery).subscribe({
      next: (response) => {
        if (response.success) {
          this.originalCode = this.sqlCode;
          this.modified = false;
          const type = this.objectData!.type === 'view' ? 'Vista' : 'SP';
          this.messageService.success(`${type} ${this.objectData!.name} guardado correctamente`);
          this.saved.emit();
        } else {
          this.error = response.error || 'Error guardando cambios';
          this.messageService.error(this.error);
        }
        this.saving = false;
      },
      error: (err) => {
        this.error = `Error guardando: ${err.message || 'Error desconocido'}`;
        this.messageService.error(this.error);
        this.saving = false;
      }
    });
  }

  private extractProcedureBody(definition: string): string {
    // Extraer desde parámetros hasta el END (sin CREATE PROCEDURE nombre)
    const match = definition.match(/CREATE\s+PROCEDURE\s+[\w\[\].]+\s+([\s\S]*)/i);
    return match ? match[1].trim() : definition;
  }

  discardChanges(): void {
    if (confirm('¿Descartar los cambios?')) {
      this.sqlCode = this.originalCode;
      this.modified = false;
      this.error = null;
      this.messageService.info('Cambios descartados');
    }
  }

  validateSyntax(): void {
    if (!this.objectData) return;

    let fullQuery: string;

    if (this.objectData.type === 'view') {
      fullQuery = `ALTER VIEW ${this.objectData.name} AS\n${this.sqlCode}`;
    } else {
      const body = this.extractProcedureBody(this.sqlCode);
      fullQuery = `ALTER PROCEDURE ${this.objectData.name}\n${body}`;
    }

    this.messageService.info('Validando sintaxis SQL...');

    this.apiService.validateQuery(fullQuery).subscribe({
      next: (response) => {
        if (response.valid) {
          this.messageService.success('✓ Sintaxis válida');
          this.error = null;
        } else {
          this.error = `Sintaxis inválida: ${response.error}`;
          this.messageService.error(this.error);
        }
      },
      error: (err) => {
        this.error = `Error validando: ${err.message || 'Error desconocido'}`;
        this.messageService.error(this.error);
      }
    });
  }

  onClose(): void {
    if (this.modified) {
      if (confirm('Hay cambios sin guardar. ¿Cerrar de todos modos?')) {
        this.close.emit();
      }
    } else {
      this.close.emit();
    }
  }
}

