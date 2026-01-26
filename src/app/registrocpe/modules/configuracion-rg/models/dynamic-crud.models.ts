// ===================== RESPONSE MODELS =====================

/**
 * Respuesta al listar todas las tablas
 * GET /api/rg/configuracion/tablas-dinamicas
 */
export interface TableListResponse {
  tables: string[];
  count: number;
}

/**
 * Metadata de una columna
 */
export interface ColumnMetadata {
  name: string;
  dataType: string;        // Ejemplo: "int", "varchar", "datetime", "decimal"
  columnSize: number;      // Tamaño de la columna
  nullable: boolean;       // Si acepta NULL
  autoIncrement: boolean;  // Si es IDENTITY/AUTO_INCREMENT
  defaultValue: string | null;
  displayName?: string;    // Nombre amigable para mostrar en la UI
}

/**
 * Metadata completa de una tabla
 * GET /api/rg/configuracion/tablas-dinamicas/{tabla}/meta
 */
export interface TableMetadata {
  tableName: string;
  schema: string;          // Ejemplo: "dbo"
  columns: ColumnMetadata[];
  primaryKeys: string[];   // Array con nombres de columnas PK
}

/**
 * Respuesta con registros de una tabla
 * GET /api/rg/configuracion/tablas-dinamicas/{tabla}
 */
export interface RecordsResponse {
  tableName: string;
  records: Record<string, any>[];  // Array de objetos con campos dinámicos
  count: number;
}

/**
 * Respuesta con registros paginados
 * GET /api/rg/configuracion/tablas-dinamicas/{tabla}/page?page=0&size=10
 */
export interface PaginatedRecordsResponse {
  tableName: string;
  records: Record<string, any>[];
  page: number;           // Página actual (0-based)
  size: number;           // Tamaño de página
  totalCount: number;     // Total de registros
  totalPages: number;     // Total de páginas
}

/**
 * Respuesta de conteo
 * GET /api/rg/configuracion/tablas-dinamicas/{tabla}/count
 */
export interface CountResponse {
  tableName: string;
  count: number;
}

/**
 * Respuesta de operación CRUD (Create/Update/Delete)
 */
export interface CrudResponse {
  tableName: string;
  message: string;
  updated?: boolean;      // Para UPDATE
  deleted?: boolean;      // Para DELETE
  record?: Record<string, any>;  // Para CREATE (registro creado)
}

// ===================== REQUEST MODELS =====================

/**
 * Request para crear un registro
 * POST /api/rg/configuracion/tablas-dinamicas/{tabla}
 *
 * Body: Objeto con los campos de la tabla (sin PK autoincrement)
 */
export interface CreateRecordRequest {
  [key: string]: any;  // Campos dinámicos según la tabla
}

/**
 * Request para actualizar un registro
 * PUT /api/rg/configuracion/tablas-dinamicas/{tabla}
 */
export interface UpdateRecordRequest {
  pkValues: Record<string, any>;  // Valores de las columnas PK
  data: Record<string, any>;      // Campos a actualizar
}

/**
 * Request para eliminar un registro
 * DELETE /api/rg/configuracion/tablas-dinamicas/{tabla}
 *
 * Body: Objeto con los valores de las columnas PK
 */
export interface DeleteRecordRequest {
  [key: string]: any;  // Valores de PK (ej: { id: 5 })
}

/**
 * Request para buscar por ID (Primary Key)
 * POST /api/rg/configuracion/tablas-dinamicas/{tabla}/find-by-id
 *
 * Body: Objeto con los valores de las columnas PK
 */
export interface FindByIdRequest {
  [key: string]: any;  // Valores de PK
}

/**
 * Request para buscar con filtros
 * POST /api/rg/configuracion/tablas-dinamicas/{tabla}/search
 *
 * Body: Objeto con campos para filtrar (usa igualdad =)
 */
export interface SearchRequest {
  [key: string]: any;  // Campos para filtrar
}

// ===================== VISTAS - NUEVAS INTERFACES =====================

/**
 * Respuesta al listar vistas
 * GET /api/rg/configuracion/tablas-dinamicas/views
 */
export interface ViewListResponse {
  views: string[];
  count: number;
}

/**
 * Respuesta al consultar una vista
 * GET /api/rg/configuracion/tablas-dinamicas/views/{viewName}
 */
export interface ViewDataResponse {
  viewName: string;
  records: Record<string, any>[];
  count: number;
}

// ===================== STORED PROCEDURES - NUEVAS INTERFACES =====================

/**
 * Información de un stored procedure
 */
export interface ProcedureInfo {
  name: string;
  schema: string;
  created: string;           // ISO-8601 datetime
  lastModified: string;      // ISO-8601 datetime
  definition: string;        // Código SQL del SP
}

/**
 * Respuesta al listar stored procedures
 * GET /api/rg/configuracion/tablas-dinamicas/procedures
 */
export interface ProcedureListResponse {
  procedures: ProcedureInfo[];
  count: number;
}

/**
 * Parámetro de un stored procedure
 */
export interface ProcedureParameter {
  name: string;              // Ejemplo: "@usuario_id"
  mode: string;              // "IN", "OUT", "INOUT"
  dataType: string;          // "int", "varchar", "datetime", etc.
  maxLength: number | null;  // Para varchar
  precision: number | null;  // Para numeric/decimal
  scale: number | null;      // Para numeric/decimal
  position: number;          // Orden del parámetro
}

/**
 * Respuesta al obtener parámetros de un SP
 * GET /api/rg/configuracion/tablas-dinamicas/procedures/{procedureName}/params
 */
export interface ProcedureParamsResponse {
  procedureName: string;
  parameters: ProcedureParameter[];
  count: number;
}

/**
 * Respuesta al ejecutar un stored procedure
 * POST /api/rg/configuracion/tablas-dinamicas/procedures/{procedureName}/execute
 */
export interface ProcedureExecutionResponse {
  success: boolean;
  message: string;
  procedureName: string;
  error?: string;            // Solo si success = false
}

// ===================== QUERIES SQL - NUEVAS INTERFACES =====================

/**
 * Request para ejecutar una query
 */
export interface QueryExecutionRequest {
  query: string;
}

/**
 * Respuesta al ejecutar una query SELECT
 * POST /api/rg/configuracion/tablas-dinamicas/query/execute
 */
export interface QuerySelectResponse {
  query: string;
  records: Record<string, any>[];
  count: number;
  success: boolean;
  error?: string;
}

/**
 * Respuesta al ejecutar una query DML/DDL
 * POST /api/rg/configuracion/tablas-dinamicas/query/execute-update
 */
export interface QueryUpdateResponse {
  query: string;
  affectedRows: number;
  success: boolean;
  error?: string;
}

/**
 * Respuesta al validar una query
 * POST /api/rg/configuracion/tablas-dinamicas/query/validate
 */
export interface QueryValidationResponse {
  valid: boolean;
  message?: string;
  error?: string;
}

// ===================== TREE NODE MODEL =====================

export enum NodeType {
  SERVER = 'server',
  DATABASE = 'database',
  TABLES_FOLDER = 'tables-folder',
  TABLE = 'table',
  VIEWS_FOLDER = 'views-folder',
  VIEW = 'view',
  PROCEDURES_FOLDER = 'procedures-folder',
  PROCEDURE = 'procedure',
  NEW_QUERY = 'new-query'
}

export interface TreeNode {
  id: string;
  label: string;
  icon: string;
  type: NodeType;
  expanded: boolean;
  children?: TreeNode[];
  data?: any;
}

// ===================== EDICIÓN DE OBJETOS - NUEVAS INTERFACES =====================

/**
 * Response: Obtener código SQL de una vista
 * GET /api/rg/configuracion/tablas-dinamicas/views/{viewName}/definition
 */
export interface ViewDefinitionResponse {
  viewName: string;
  definition: string;      // Código SQL completo
  objectType: 'VIEW';
}

/**
 * Response: Obtener código SQL de un stored procedure
 * GET /api/rg/configuracion/tablas-dinamicas/procedures/{procedureName}/definition
 */
export interface ProcedureDefinitionResponse {
  procedureName: string;
  definition: string;      // Código SQL completo
  objectType: 'PROCEDURE';
}

/**
 * Datos para el editor de objetos
 */
export interface ObjectEditorData {
  type: 'view' | 'procedure';
  name: string;
  definition?: string;
}

