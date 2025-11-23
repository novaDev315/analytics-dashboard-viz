'use client';

import { createContext, useContext, ReactNode } from 'react';

type Role = 'admin' | 'editor' | 'viewer';
type Permission =
  | 'dashboard:create'
  | 'dashboard:edit'
  | 'dashboard:delete'
  | 'dashboard:share'
  | 'dashboard:view'
  | 'widget:create'
  | 'widget:edit'
  | 'widget:delete'
  | 'query:create'
  | 'query:edit'
  | 'query:delete'
  | 'query:execute'
  | 'datasource:create'
  | 'datasource:edit'
  | 'datasource:delete'
  | 'user:manage'
  | 'settings:manage'
  | 'export:pdf'
  | 'export:csv'
  | 'report:schedule';

// Role-based permission matrix
const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  admin: [
    'dashboard:create', 'dashboard:edit', 'dashboard:delete', 'dashboard:share', 'dashboard:view',
    'widget:create', 'widget:edit', 'widget:delete',
    'query:create', 'query:edit', 'query:delete', 'query:execute',
    'datasource:create', 'datasource:edit', 'datasource:delete',
    'user:manage', 'settings:manage',
    'export:pdf', 'export:csv', 'report:schedule',
  ],
  editor: [
    'dashboard:create', 'dashboard:edit', 'dashboard:share', 'dashboard:view',
    'widget:create', 'widget:edit',
    'query:create', 'query:edit', 'query:execute',
    'datasource:create', 'datasource:edit',
    'export:pdf', 'export:csv', 'report:schedule',
  ],
  viewer: [
    'dashboard:view',
    'query:execute',
    'export:pdf', 'export:csv',
  ],
};

interface PermissionContextType {
  role: Role;
  permissions: Permission[];
  hasPermission: (permission: Permission) => boolean;
  hasAnyPermission: (permissions: Permission[]) => boolean;
  hasAllPermissions: (permissions: Permission[]) => boolean;
}

const PermissionContext = createContext<PermissionContextType | undefined>(undefined);

interface PermissionProviderProps {
  children: ReactNode;
  role: Role;
}

export function PermissionProvider({ children, role }: PermissionProviderProps) {
  const permissions = ROLE_PERMISSIONS[role] || [];

  const hasPermission = (permission: Permission) => permissions.includes(permission);
  const hasAnyPermission = (perms: Permission[]) => perms.some((p) => permissions.includes(p));
  const hasAllPermissions = (perms: Permission[]) => perms.every((p) => permissions.includes(p));

  return (
    <PermissionContext.Provider
      value={{ role, permissions, hasPermission, hasAnyPermission, hasAllPermissions }}
    >
      {children}
    </PermissionContext.Provider>
  );
}

export function usePermissions() {
  const context = useContext(PermissionContext);
  if (!context) {
    throw new Error('usePermissions must be used within a PermissionProvider');
  }
  return context;
}

// Component to conditionally render based on permissions
interface PermissionGateProps {
  children: ReactNode;
  permission?: Permission;
  permissions?: Permission[];
  requireAll?: boolean;
  fallback?: ReactNode;
}

export function PermissionGate({
  children,
  permission,
  permissions,
  requireAll = false,
  fallback = null,
}: PermissionGateProps) {
  const { hasPermission, hasAnyPermission, hasAllPermissions } = usePermissions();

  let hasAccess = false;

  if (permission) {
    hasAccess = hasPermission(permission);
  } else if (permissions) {
    hasAccess = requireAll ? hasAllPermissions(permissions) : hasAnyPermission(permissions);
  }

  return hasAccess ? <>{children}</> : <>{fallback}</>;
}

// Hook for checking specific permission
export function useHasPermission(permission: Permission) {
  const { hasPermission } = usePermissions();
  return hasPermission(permission);
}
