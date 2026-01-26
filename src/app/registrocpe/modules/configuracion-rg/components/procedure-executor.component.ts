import { Component, Input, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { DynamicCrudApiService } from '../services/dynamic-crud-api.service';
import { DynamicMessageService } from '../services/dynamic-message.service';
import { ProcedureParameter } from '../models/dynamic-crud.models';

@Component({
  selector: 'app-procedure-executor',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="procedure-container" *ngIf="procedureName">
      <!-- Header -->
      <div class="procedure-header">
        <div class="header-left">
          <h3>⚙️ Stored Procedure: {{ procedureName }}</h3>
        </div>
        <div class="header-actions">
          <button class="btn-primary"
                  (click)="execute()"
                  [disabled]="!paramForm.valid || loading">
            <span *ngIf="loading" class="spinner-small"></span>
            {{ loading ? 'Ejecutando...' : '▶️ Ejecutar' }}
          </button>
        </div>
      </div>

      <!-- Loading Params -->
      <div class="loading-container" *ngIf="loadingParams">
        <div class="spinner"></div>
        <p>Cargando parámetros...</p>
      </div>

      <!-- Parameters Form -->
      <div class="params-section" *ngIf="!loadingParams">
        <form [formGroup]="paramForm">
          <h4>Parámetros ({{ parameters.length }})</h4>

          <div class="no-params" *ngIf="parameters.length === 0">
            <p>✓ Este stored procedure no requiere parámetros</p>
          </div>

          <div class="param-grid" *ngIf="parameters.length > 0">
            <div class="param-row" *ngFor="let param of parameters">
              <div class="param-info">
                <label [for]="param.name" class="param-label">
                  {{ param.name }}
                  <span class="required" *ngIf="param.mode === 'IN'">*</span>
                </label>
                <span class="param-meta">
                  <span class="param-type">{{ param.dataType }}</span>
                  <span class="param-mode">{{ param.mode }}</span>
                </span>
              </div>

              <div class="param-input">
                <!-- Input según tipo de dato -->
                <input *ngIf="getInputType(param.dataType) === 'text'"
                       type="text"
                       [id]="param.name"
                       [formControlName]="param.name"
                       [placeholder]="'Ingrese ' + param.name"
                       class="form-control">

                <input *ngIf="getInputType(param.dataType) === 'number'"
                       type="number"
                       [id]="param.name"
                       [formControlName]="param.name"
                       [placeholder]="'Ingrese ' + param.name"
                       class="form-control">

                <input *ngIf="getInputType(param.dataType) === 'date'"
                       type="date"
                       [id]="param.name"
                       [formControlName]="param.name"
                       class="form-control">

                <input *ngIf="getInputType(param.dataType) === 'datetime-local'"
                       type="datetime-local"
                       [id]="param.name"
                       [formControlName]="param.name"
                       class="form-control">

                <div *ngIf="getInputType(param.dataType) === 'checkbox'" class="checkbox-wrapper">
                  <input type="checkbox"
                         [id]="param.name"
                         [formControlName]="param.name"
                         class="form-checkbox">
                  <label [for]="param.name">{{ param.name }}</label>
                </div>

                <div class="param-error" *ngIf="paramForm.get(param.name)?.invalid && paramForm.get(param.name)?.touched">
                  Campo requerido
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>

      <!-- Result Panel -->
      <div class="result-section" *ngIf="result">
        <h4>Resultado de Ejecución</h4>

        <div class="result-success" *ngIf="result.success">
          <span class="icon">✅</span>
          <div class="result-content">
            <p class="result-message">{{ result.message }}</p>
            <p class="result-detail">Procedimiento: {{ result.procedureName }}</p>
          </div>
        </div>

        <div class="result-error" *ngIf="!result.success">
          <span class="icon">❌</span>
          <div class="result-content">
            <p class="result-message">Error al ejecutar el procedimiento</p>
            <p class="result-detail">{{ result.error }}</p>
          </div>
        </div>
      </div>

      <!-- Error Panel -->
      <div class="error-section" *ngIf="error">
        <span class="icon">⚠️</span>
        <p>{{ error }}</p>
      </div>
    </div>

    <div class="empty-state" *ngIf="!procedureName">
      <div class="icon">⚙️</div>
      <h3>Selecciona un Stored Procedure</h3>
      <p>Selecciona un procedimiento del explorador para ejecutarlo</p>
    </div>
  `,
  styles: [`
    .procedure-container {
      display: flex;
      flex-direction: column;
      height: 100%;
      background: #1e1e1e;
      color: #d4d4d4;
    }

    .procedure-header {
      background: #2d2d30;
      padding: 12px 16px;
      border-bottom: 1px solid #3f3f46;
      display: flex;
      justify-content: space-between;
      align-items: center;

      h3 {
        margin: 0;
        font-size: 16px;
        font-weight: 600;
      }
    }

    .btn-primary {
      background: #0e639c;
      border: 1px solid #007acc;
      color: white;
      padding: 6px 16px;
      font-size: 12px;
      cursor: pointer;
      transition: all 0.15s;
      display: flex;
      align-items: center;
      gap: 6px;

      &:hover:not(:disabled) {
        background: #1177bb;
      }

      &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }

      .spinner-small {
        border: 2px solid transparent;
        border-top: 2px solid white;
        border-radius: 50%;
        width: 12px;
        height: 12px;
        animation: spin 0.8s linear infinite;
      }
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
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

    .params-section {
      flex: 1;
      overflow-y: auto;
      padding: 16px;

      h4 {
        margin: 0 0 16px;
        color: #d4d4d4;
        font-size: 14px;
        font-weight: 600;
      }

      .no-params {
        background: #252526;
        padding: 16px;
        border-radius: 4px;
        text-align: center;
        color: #969696;

        p {
          margin: 0;
        }
      }
    }

    .param-grid {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .param-row {
      background: #252526;
      padding: 12px;
      border-radius: 4px;
      border: 1px solid #3f3f46;
    }

    .param-info {
      margin-bottom: 8px;

      .param-label {
        display: block;
        font-size: 13px;
        font-weight: 600;
        color: #d4d4d4;
        margin-bottom: 4px;

        .required {
          color: #f48771;
          margin-left: 2px;
        }
      }

      .param-meta {
        display: flex;
        gap: 8px;
        font-size: 11px;

        .param-type {
          color: #4ec9b0;
        }

        .param-mode {
          color: #969696;
          text-transform: uppercase;
        }
      }
    }

    .param-input {
      .form-control {
        width: 100%;
        background: #1e1e1e;
        border: 1px solid #3f3f46;
        color: #d4d4d4;
        padding: 6px 10px;
        font-size: 12px;
        border-radius: 2px;

        &:focus {
          outline: none;
          border-color: #007acc;
        }
      }

      .checkbox-wrapper {
        display: flex;
        align-items: center;
        gap: 8px;

        .form-checkbox {
          width: 16px;
          height: 16px;
          cursor: pointer;
        }

        label {
          cursor: pointer;
          font-size: 12px;
        }
      }

      .param-error {
        color: #f48771;
        font-size: 11px;
        margin-top: 4px;
      }
    }

    .result-section, .error-section {
      background: #252526;
      padding: 16px;
      border-top: 1px solid #3f3f46;

      h4 {
        margin: 0 0 12px;
        font-size: 14px;
        font-weight: 600;
      }
    }

    .result-success, .result-error {
      display: flex;
      gap: 12px;
      padding: 12px;
      border-radius: 4px;

      .icon {
        font-size: 24px;
      }

      .result-content {
        flex: 1;

        .result-message {
          margin: 0 0 4px;
          font-size: 13px;
          font-weight: 600;
        }

        .result-detail {
          margin: 0;
          font-size: 12px;
          color: #969696;
        }
      }
    }

    .result-success {
      background: #1a3d1a;
      border: 1px solid #2d5a2d;

      .result-message {
        color: #4ec9b0;
      }
    }

    .result-error {
      background: #3d1a1a;
      border: 1px solid #5a2d2d;

      .result-message {
        color: #f48771;
      }
    }

    .error-section {
      display: flex;
      gap: 12px;
      background: #3d1a1a;
      border: 1px solid #5a2d2d;

      .icon {
        font-size: 24px;
      }

      p {
        margin: 0;
        color: #f48771;
        font-size: 12px;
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
export class ProcedureExecutorComponent implements OnInit, OnChanges {
  @Input() procedureName: string = '';

  loading = false;
  loadingParams = false;
  parameters: ProcedureParameter[] = [];
  paramForm: FormGroup;
  result: any = null;
  error: string | null = null;

  constructor(
    private fb: FormBuilder,
    private apiService: DynamicCrudApiService,
    private messageService: DynamicMessageService
  ) {
    this.paramForm = this.fb.group({});
  }

  ngOnInit(): void {
    if (this.procedureName) {
      this.loadParameters();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['procedureName'] && this.procedureName) {
      this.result = null;
      this.error = null;
      this.loadParameters();
    }
  }

  loadParameters(): void {
    if (!this.procedureName) return;

    this.loadingParams = true;

    this.apiService.getProcedureParams(this.procedureName).subscribe({
      next: (response) => {
        this.parameters = response.parameters;
        this.buildForm();
        this.loadingParams = false;
      },
      error: (err) => {
        this.error = `Error cargando parámetros: ${err.message}`;
        this.messageService.error(this.error);
        this.loadingParams = false;
      }
    });
  }

  buildForm(): void {
    const group: any = {};

    this.parameters.forEach(param => {
      const validators = param.mode === 'IN' ? [Validators.required] : [];

      // Valor por defecto según tipo
      let defaultValue: any = '';
      if (param.dataType.toLowerCase().includes('bit') || param.dataType.toLowerCase().includes('bool')) {
        defaultValue = false;
      }

      group[param.name] = [defaultValue, validators];
    });

    this.paramForm = this.fb.group(group);
  }

  getInputType(dataType: string): string {
    const type = dataType.toLowerCase();

    if (type.includes('int') || type.includes('numeric') || type.includes('decimal') || type.includes('float') || type.includes('money')) {
      return 'number';
    }
    if (type.includes('date') && !type.includes('time')) {
      return 'date';
    }
    if (type.includes('datetime') || type.includes('timestamp')) {
      return 'datetime-local';
    }
    if (type.includes('bit') || type.includes('bool')) {
      return 'checkbox';
    }
    return 'text';
  }

  execute(): void {
    if (!this.paramForm.valid) {
      this.messageService.warning('Por favor completa todos los campos requeridos');
      return;
    }

    this.loading = true;
    this.error = null;
    this.result = null;

    const params = this.paramForm.value;

    this.apiService.executeProcedure(this.procedureName, params).subscribe({
      next: (response) => {
        this.result = response;
        this.loading = false;

        if (response.success) {
          this.messageService.success(response.message);
        } else {
          this.error = response.error || 'Error desconocido';
          this.messageService.error(this.error);
        }
      },
      error: (err) => {
        this.error = `Error ejecutando procedimiento: ${err.message}`;
        this.messageService.error(this.error);
        this.loading = false;
      }
    });
  }
}

