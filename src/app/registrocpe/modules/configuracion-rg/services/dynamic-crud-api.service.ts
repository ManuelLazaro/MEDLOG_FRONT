import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Config } from "@root/config";
import {
  TableListResponse,
  TableMetadata,
  RecordsResponse,
  PaginatedRecordsResponse,
  CountResponse,
  CrudResponse,
  CreateRecordRequest,
  DeleteRecordRequest,
  FindByIdRequest,
  SearchRequest,
  ViewListResponse,
  ViewDataResponse,
  ProcedureListResponse,
  ProcedureParamsResponse,
  ProcedureExecutionResponse,
  QuerySelectResponse,
  QueryUpdateResponse,
  QueryValidationResponse,
  ViewDefinitionResponse,
  ProcedureDefinitionResponse
} from '../models/dynamic-crud.models';

@Injectable({
  providedIn: 'root'
})
export class DynamicCrudApiService {
  private readonly API_URL = Config.API_URL + '/api/rg/configuracion/tablas-dinamicas';

  constructor(private http: HttpClient) {}

  // 1. Listar todas las tablas rg_*
  getTables(): Observable<TableListResponse> {
    return this.http.get<TableListResponse>(`${this.API_URL}`);
  }

  // 2. Obtener metadata de una tabla
  getTableMetadata(tableName: string): Observable<TableMetadata> {
    return this.http.get<TableMetadata>(`${this.API_URL}/${tableName}/meta`);
  }

  // 3. Contar registros
  countRecords(tableName: string): Observable<CountResponse> {
    return this.http.get<CountResponse>(`${this.API_URL}/${tableName}/count`);
  }

  // 4. Obtener todos los registros
  getRecords(tableName: string): Observable<RecordsResponse> {
    return this.http.get<RecordsResponse>(`${this.API_URL}/${tableName}`);
  }

  // 5. Obtener registros paginados
  getRecordsPaginated(
    tableName: string,
    page: number,
    size: number
  ): Observable<PaginatedRecordsResponse> {
    return this.http.get<PaginatedRecordsResponse>(
      `${this.API_URL}/${tableName}/page?page=${page}&size=${size}`
    );
  }

  // 6. Buscar por ID (Primary Key)
  findById(tableName: string, pkValues: FindByIdRequest): Observable<RecordsResponse> {
    return this.http.post<RecordsResponse>(
      `${this.API_URL}/${tableName}/find-by-id`,
      pkValues
    );
  }

  // 7. Crear registro
  createRecord(tableName: string, data: CreateRecordRequest): Observable<CrudResponse> {
    return this.http.post<CrudResponse>(`${this.API_URL}/${tableName}`, data);
  }

  // 8. Actualizar registro
  updateRecord(
    tableName: string,
    pkValues: Record<string, any>,
    data: Record<string, any>
  ): Observable<CrudResponse> {
    const body = { pkValues, data };
    return this.http.put<CrudResponse>(`${this.API_URL}/${tableName}`, body);
  }

  // 9. Eliminar registro
  deleteRecord(tableName: string, pkValues: DeleteRecordRequest): Observable<CrudResponse> {
    return this.http.request<CrudResponse>(
      'DELETE',
      `${this.API_URL}/${tableName}`,
      { body: pkValues }
    );
  }

  // 10. Buscar con filtros
  searchRecords(tableName: string, filters: SearchRequest): Observable<RecordsResponse> {
    return this.http.post<RecordsResponse>(
      `${this.API_URL}/${tableName}/search`,
      filters
    );
  }

  // ==================== NUEVOS MÉTODOS: VISTAS ====================

  /**
   * Lista todas las vistas vw_rg*
   */
  getViews(): Observable<ViewListResponse> {
    return this.http.get<ViewListResponse>(`${this.API_URL}/views`);
  }

  /**
   * Consulta datos de una vista
   */
  queryView(viewName: string): Observable<ViewDataResponse> {
    return this.http.get<ViewDataResponse>(`${this.API_URL}/views/${viewName}`);
  }

  /**
   * Obtiene metadata de una vista
   */
  getViewMetadata(viewName: string): Observable<TableMetadata> {
    return this.http.get<TableMetadata>(`${this.API_URL}/views/${viewName}/meta`);
  }

  // ==================== NUEVOS MÉTODOS: STORED PROCEDURES ====================

  /**
   * Lista todos los stored procedures sp_rg*
   */
  getProcedures(): Observable<ProcedureListResponse> {
    return this.http.get<ProcedureListResponse>(`${this.API_URL}/procedures`);
  }

  /**
   * Obtiene parámetros de un stored procedure
   */
  getProcedureParams(procedureName: string): Observable<ProcedureParamsResponse> {
    return this.http.get<ProcedureParamsResponse>(
      `${this.API_URL}/procedures/${procedureName}/params`
    );
  }

  /**
   * Ejecuta un stored procedure con parámetros
   */
  executeProcedure(
    procedureName: string,
    parameters: Record<string, any>
  ): Observable<ProcedureExecutionResponse> {
    return this.http.post<ProcedureExecutionResponse>(
      `${this.API_URL}/procedures/${procedureName}/execute`,
      parameters
    );
  }

  // ==================== NUEVOS MÉTODOS: QUERIES SQL ====================

  /**
   * Ejecuta una query SELECT
   */
  executeSelectQuery(query: string): Observable<QuerySelectResponse> {
    return this.http.post<QuerySelectResponse>(
      `${this.API_URL}/query/execute`,
      { query }
    );
  }

  /**
   * Ejecuta una query DML/DDL (INSERT, UPDATE, DELETE, CREATE, etc.)
   */
  executeUpdateQuery(query: string): Observable<QueryUpdateResponse> {
    return this.http.post<QueryUpdateResponse>(
      `${this.API_URL}/query/execute-update`,
      { query }
    );
  }

  /**
   * Valida la sintaxis de una query SQL
   */
  validateQuery(query: string): Observable<QueryValidationResponse> {
    return this.http.post<QueryValidationResponse>(
      `${this.API_URL}/query/validate`,
      { query }
    );
  }

  // ==================== NUEVOS MÉTODOS: EDICIÓN DE OBJETOS ====================

  /**
   * Obtiene el código SQL de una vista
   */
  getViewDefinition(viewName: string): Observable<ViewDefinitionResponse> {
    return this.http.get<ViewDefinitionResponse>(
      `${this.API_URL}/views/${viewName}/definition`
    );
  }

  /**
   * Obtiene el código SQL de un stored procedure
   */
  getProcedureDefinition(procedureName: string): Observable<ProcedureDefinitionResponse> {
    return this.http.get<ProcedureDefinitionResponse>(
      `${this.API_URL}/procedures/${procedureName}/definition`
    );
  }
}

