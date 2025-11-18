// Chart Colors
export const CHART_COLORS = [
  '#3b82f6', // blue
  '#8b5cf6', // purple
  '#ec4899', // pink
  '#f59e0b', // amber
  '#10b981', // green
  '#06b6d4', // cyan
  '#f97316', // orange
  '#6366f1', // indigo
  '#14b8a6', // teal
  '#ef4444', // red
];

// Plan Types
export const PLAN_TYPES = {
  FREE: 'free',
  STARTER: 'starter',
  PROFESSIONAL: 'professional',
  ENTERPRISE: 'enterprise',
} as const;

// User Roles
export const USER_ROLES = {
  ADMIN: 'admin',
  EDITOR: 'editor',
  VIEWER: 'viewer',
} as const;

// Data Source Statuses
export const DATA_SOURCE_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  ERROR: 'error',
} as const;

// Widget Types
export const WIDGET_TYPES = {
  LINE: 'line',
  BAR: 'bar',
  PIE: 'pie',
  SCATTER: 'scatter',
  HEATMAP: 'heatmap',
  TABLE: 'table',
  METRIC: 'metric',
  AREA: 'area',
  DONUT: 'donut',
  GAUGE: 'gauge',
} as const;

// Default Cache Duration (in seconds)
export const DEFAULT_CACHE_DURATION = 300; // 5 minutes

// Max File Upload Size (in bytes)
export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

// Pagination
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

// Date Formats
export const DATE_FORMATS = {
  SHORT: 'MMM d, yyyy',
  LONG: 'MMMM d, yyyy',
  WITH_TIME: 'MMM d, yyyy h:mm a',
  ISO: "yyyy-MM-dd'T'HH:mm:ss",
} as const;

// API Endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    ME: '/auth/me',
  },
  DATA_SOURCES: '/data-sources',
  QUERIES: '/queries',
  DASHBOARDS: '/dashboards',
  WIDGETS: '/widgets',
  REPORTS: '/reports',
  USERS: '/users',
} as const;

// WebSocket Events
export const WS_EVENTS = {
  CONNECT: 'connect',
  DISCONNECT: 'disconnect',
  DASHBOARD_UPDATE: 'dashboard:update',
  QUERY_EXECUTE: 'query:execute',
  WIDGET_UPDATE: 'widget:update',
} as const;
