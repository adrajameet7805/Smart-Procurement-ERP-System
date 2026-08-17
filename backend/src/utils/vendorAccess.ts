import { UserRole, VendorNetworkLevel } from '@prisma/client';

/**
 * Vendor Network Visibility — single source of truth.
 *
 * Hierarchical by construction: each role lists every VendorNetworkLevel it
 * can see. Visibility is cumulative (Manager = Officer ∪ Manager), so a
 * future third tier only means:
 *   1. add the value to the VendorNetworkLevel enum in schema.prisma
 *   2. add one entry (or extend an existing one) below
 * No query anywhere else needs to change — every query goes through
 * getVisibleNetworkLevels()/assertCanViewNetworkLevels() instead of
 * hardcoding role comparisons.
 */
const NETWORK_VISIBILITY: Record<Exclude<UserRole, 'ADMIN'>, VendorNetworkLevel[]> = {
  MANAGER: ['OFFICER', 'MANAGER'],
  PROCUREMENT_OFFICER: ['OFFICER'],
  VENDOR: [],
};

// Extend this when a new VendorNetworkLevel enum value is added — this one
// line is the only place Admin's bypass needs to change.
export const ALL_NETWORK_LEVELS: VendorNetworkLevel[] = ['OFFICER', 'MANAGER'];

/** Which VendorNetworkLevel[] a given role is allowed to see. */
export function getVisibleNetworkLevels(role: UserRole): VendorNetworkLevel[] {
  if (role === 'ADMIN') return ALL_NETWORK_LEVELS; // unconditional system override, not a hierarchy entry
  return NETWORK_VISIBILITY[role as Exclude<UserRole, 'ADMIN'>] ?? [];
}

/** True if `role` is permitted to see vendors classified at `level`. */
export function canViewNetworkLevel(role: UserRole, level: VendorNetworkLevel): boolean {
  return getVisibleNetworkLevels(role).includes(level);
}

/**
 * Which network level a NEW registration should be routed to for review,
 * given the level the applicant selected. Registration routing mirrors
 * network level 1:1 today (OFFICER level -> Officer queue, MANAGER level ->
 * Manager queue) — kept as its own function so routing logic can diverge
 * from viewing logic later without touching call sites.
 */
export function reviewerRoleForNetworkLevel(level: VendorNetworkLevel): UserRole {
  return level === 'MANAGER' ? 'MANAGER' : 'PROCUREMENT_OFFICER';
}

/**
 * Can `role` approve/reject a pending registration that was routed to
 * `registeredForRole`'s queue? A reviewer must be able to see that tier AND
 * a Procurement Officer must never approve a Manager-routed registration,
 * even though a Manager's queue *shows* Officer-tier items — visibility and
 * approval authority are not the same thing.
 */
export function canReviewRegistration(role: UserRole, registeredForRole: UserRole | null): boolean {
  if (!registeredForRole) return false;
  if (role === 'ADMIN') return true; // unconditional system override — keep as the one line, do not duplicate under MANAGER
  if (role === 'MANAGER') return true; // Manager's own tier rule covers Officer- or Manager-routed items — not because it happens to match Admin
  if (role === 'PROCUREMENT_OFFICER') return registeredForRole === 'PROCUREMENT_OFFICER';
  return false;
}
