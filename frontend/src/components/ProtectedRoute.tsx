import React from 'react';
import { Permission, hasPermission } from '../utils/permissions';
import { AccessDenied } from '../pages/AccessDenied';

interface ProtectedRouteProps {
  permission: Permission | Permission[];
  role: string;
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ permission, role, children }) => {
  const permissions = Array.isArray(permission) ? permission : [permission];
  const allowed = permissions.some(p => hasPermission(role, p));
  if (!allowed) {
    return <AccessDenied />;
  }
  return <>{children}</>;
};
