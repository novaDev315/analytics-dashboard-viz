// User Types
export interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role: string;
  avatar?: string;
  organizationId: string;
}

// Organization Types
export interface Organization {
  id: string;
  name: string;
  slug: string;
  planType: string;
  settings?: any;
}

// Data Source Types
export enum DataSourceType {
  POSTGRESQL = 'postgresql',
  MYSQL = 'mysql',
  SQLSERVER = 'sqlserver',
  MONGODB = 'mongodb',
  BIGQUERY = 'bigquery',
  SNOWFLAKE = 'snowflake',
  REDSHIFT = 'redshift',
  CSV = 'csv',
  API = 'api',
}

export interface DataSource {
  id: string;
  name: string;
  type: DataSourceType;
  connectionConfig: any;
  status: string;
  organizationId: string;
}

// Query Types
export interface Query {
  id: string;
  name: string;
  description?: string;
  sqlQuery: string;
  parameters?: any;
  cacheDuration: number;
  isPublic: boolean;
  dataSourceId: string;
  organizationId: string;
}

export interface QueryResult {
  data: any[];
  cached: boolean;
  executedAt: Date;
}

// Dashboard Types
export interface Dashboard {
  id: string;
  name: string;
  description?: string;
  layout?: any;
  theme?: any;
  isPublic: boolean;
  shareToken?: string;
  organizationId: string;
  createdById: string;
}

// Widget Types
export enum WidgetType {
  LINE = 'line',
  BAR = 'bar',
  PIE = 'pie',
  SCATTER = 'scatter',
  HEATMAP = 'heatmap',
  TABLE = 'table',
  METRIC = 'metric',
  AREA = 'area',
  DONUT = 'donut',
  GAUGE = 'gauge',
}

export interface Widget {
  id: string;
  widgetType: WidgetType;
  config: any;
  position: {
    x: number;
    y: number;
    w: number;
    h: number;
  };
  refreshRate?: number;
  dashboardId: string;
  queryId?: string;
}

// Report Types
export enum DeliveryMethod {
  EMAIL = 'email',
  SLACK = 'slack',
  WEBHOOK = 'webhook',
}

export enum ReportFormat {
  PDF = 'pdf',
  PNG = 'png',
  CSV = 'csv',
}

export interface ScheduledReport {
  id: string;
  name: string;
  scheduleCron: string;
  deliveryMethod: DeliveryMethod;
  recipients: any;
  format: ReportFormat;
  isActive: boolean;
  dashboardId: string;
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T = any> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
