import { UserRole, VendorNetworkLevel } from '../types';

/**
 * Vendor Network Visibility — mirrors backend/src/utils/vendorAccess.ts
 * exactly. This is a UI-CONVENIENCE filter only, never the security
 * boundary — the backend enforces the real boundary server-side on every
 * request. Keep the two maps in sync; a future third tier means adding one
 * entry here AND one entry on the backend, nowhere else.
 */
const NETWORK_VISIBILITY: Record<Exclude<UserRole, 'ADMIN'>, VendorNetworkLevel[]> = {
  MANAGER: ['OFFICER', 'MANAGER'],
  PROCUREMENT_OFFICER: ['OFFICER'],
  VENDOR: [],
};

// Extend this when a new VendorNetworkLevel enum value is added — this one
// line is the only place Admin's bypass needs to change.
export const ALL_NETWORK_LEVELS: VendorNetworkLevel[] = ['OFFICER', 'MANAGER'];

export function getVisibleNetworkLevels(role: UserRole): VendorNetworkLevel[] {
  if (role === 'ADMIN') return ALL_NETWORK_LEVELS; // unconditional system override, not a hierarchy entry
  return NETWORK_VISIBILITY[role as Exclude<UserRole, 'ADMIN'>] ?? [];
}

export function canViewNetworkLevel(role: UserRole, level: VendorNetworkLevel): boolean {
  return getVisibleNetworkLevels(role).includes(level);
}

/** Which reviewer role a new registration should route to, given the selected tier. */
export function reviewerRoleForNetworkLevel(level: VendorNetworkLevel): UserRole {
  return level === 'MANAGER' ? 'MANAGER' : 'PROCUREMENT_OFFICER';
}

/** Mirrors backend canReviewRegistration() — used to hide/disable approve/reject buttons. */
export function canReviewRegistration(role: UserRole, registeredForRole: UserRole | null | undefined): boolean {
  if (!registeredForRole) return false;
  if (role === 'ADMIN') return true; // unconditional system override
  if (role === 'MANAGER') return true; // Manager's own tier rule, not coincidence with Admin
  if (role === 'PROCUREMENT_OFFICER') return registeredForRole === 'PROCUREMENT_OFFICER';
  return false;
}

export const NETWORK_LEVEL_LABELS: Record<VendorNetworkLevel, string> = {
  OFFICER: 'Officer Network',
  MANAGER: 'Manager Network',
};

export const INDUSTRY_LABELS: Record<string, string> = {
  IT: 'IT & Technology',
  MANUFACTURING: 'Manufacturing',
  CONSTRUCTION: 'Construction',
  HEALTHCARE: 'Healthcare',
  LOGISTICS: 'Logistics',
  FMCG: 'FMCG',
  EDUCATION: 'Education',
  OTHER: 'Other',
};
