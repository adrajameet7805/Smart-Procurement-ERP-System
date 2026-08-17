export type Permission = 
  | 'VIEW_DASHBOARD'
  | 'MANAGE_USERS'
  | 'MANAGE_VENDORS'
  | 'VIEW_VENDOR_NETWORK' // Read-only vendor network visibility (no add/edit) — Managers
  | 'MANAGE_RFQS'
  | 'COMPARE_QUOTATIONS'
  | 'MANAGE_APPROVALS'
  | 'MANAGE_DOCUMENTS'
  | 'VIEW_REPORTS';

export const ROLE_PERMISSIONS: Record<string, Permission[]> = {
  ADMIN: [
    'VIEW_DASHBOARD',
    'MANAGE_USERS',
    'MANAGE_VENDORS',
    'MANAGE_RFQS',
    'COMPARE_QUOTATIONS',
    'MANAGE_APPROVALS',
    'MANAGE_DOCUMENTS',
    'VIEW_REPORTS'
  ],
  PROCUREMENT_OFFICER: [
    'VIEW_DASHBOARD',
    'MANAGE_VENDORS',
    'MANAGE_RFQS',
    'COMPARE_QUOTATIONS',
    'MANAGE_APPROVALS',
    'MANAGE_DOCUMENTS',
    'VIEW_REPORTS'
  ],
  MANAGER: [
    'VIEW_DASHBOARD',
    'VIEW_VENDOR_NETWORK', // Read-only: sees Officer + Manager tier vendors, cannot add/edit
    'MANAGE_RFQS', // Managers can author/publish/close RFQs, same workflow as Officers
    'MANAGE_APPROVALS',
    'MANAGE_DOCUMENTS',
    'VIEW_REPORTS'
  ],
  VENDOR: [
    'MANAGE_RFQS', // Bidding on assigned RFQs
    'MANAGE_DOCUMENTS' // Viewing/Acknowledging POs & Invoices
  ]
};

// MANAGE_VENDORS implies VIEW_VENDOR_NETWORK — anyone with full vendor CRUD
// can obviously also just view the network. Kept as an implication (rather
// than duplicating the grant into every role's array) so every read surface
// can check hasPermission(role, 'VIEW_VENDOR_NETWORK') alone, per Decision 0a.
export function hasPermission(role: string, permission: Permission): boolean {
  const granted = ROLE_PERMISSIONS[role] || [];
  if (granted.includes(permission)) return true;
  if (permission === 'VIEW_VENDOR_NETWORK' && granted.includes('MANAGE_VENDORS')) return true;
  return false;
}
