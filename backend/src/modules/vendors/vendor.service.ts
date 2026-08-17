import { prisma } from '../../config/database';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { UserRole, VendorNetworkLevel, VendorIndustry, VendorStatus } from '@prisma/client';
import {
  getVisibleNetworkLevels,
  reviewerRoleForNetworkLevel,
  canReviewRegistration,
} from '../../utils/vendorAccess';

// ─────────────────────────────────────────────
// SCHEMAS
// ─────────────────────────────────────────────

const baseVendorFields = {
  companyName: z.string().min(2).max(255),
  gstNumber: z.string().regex(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/, 'Invalid GST number').optional(),
  category: z.string().min(1).max(100),
  contactName: z.string().min(2).max(255),
  contactEmail: z.string().email(),
  contactPhone: z.string().optional(),
  address: z.string().optional(),
  rating: z.number().default(4.0),
  location: z.string().default('Maharashtra'),
  notes: z.string().optional(),
  networkLevel: z.nativeEnum(VendorNetworkLevel),
  industry: z.nativeEnum(VendorIndustry),
};

// Admin/Officer "Add Vendor" flow (Vendors.tsx) — skips approval, ACTIVE immediately.
export const createVendorSchema = z.object(baseVendorFields);

// Public self-registration flow (unauthenticated "Apply as a Vendor" page) —
// always enters PENDING_APPROVAL and routes to a reviewer queue.
export const registerVendorSchema = z.object(baseVendorFields);

// ─────────────────────────────────────────────
// READ
// ─────────────────────────────────────────────

export async function getAllVendors(
  filters: {
    status?: VendorStatus;
    category?: string;
    search?: string;
    networkLevel?: VendorNetworkLevel;
    industry?: VendorIndustry;
  },
  role: UserRole,
  vendorId?: string
) {
  const { status, category, search, networkLevel, industry } = filters;

  const visibleLevels = getVisibleNetworkLevels(role);
  if (visibleLevels.length === 0) {
    if (role === 'VENDOR' && vendorId) {
      // A vendor can only see their own profile
      return prisma.vendor.findMany({ where: { id: vendorId } });
    }
    return []; // e.g. VENDOR role — no network visibility at all
  }

  const where: any = {
    // Server-side enforced — never trust a frontend-only filter. A role can
    // never fetch vendors outside its visible tiers even via direct query
    // param manipulation, because this clause is always applied and the
    // caller-requested networkLevel below can only narrow it, never replace it.
    networkLevel: { in: visibleLevels },
  };
  if (status) where.status = status;
  if (category) where.category = category;
  // Caller-requested networkLevel/industry filters further NARROW the
  // already-permitted set (AND, not a way to escape it). Intersect with
  // visibleLevels rather than overwriting the `in` clause above — an Officer
  // who manually passes ?networkLevel=MANAGER must get an empty result, not
  // a bypass.
  if (networkLevel) {
    where.networkLevel = visibleLevels.includes(networkLevel)
      ? networkLevel
      : { in: [] }; // requested tier is outside what this role can see — return nothing
  }
  if (industry) where.industry = industry;
  if (search) {
    where.OR = [
      { companyName: { contains: search } },
      { contactEmail: { contains: search } },
      { gstNumber: { contains: search } },
    ];
  }

  const vendors = await prisma.vendor.findMany({
    where,
    orderBy: { createdAt: 'desc' },
  });

  return vendors;
}

export async function getVendorById(id: string, role: UserRole) {
  const vendor = await prisma.vendor.findUnique({
    where: { id },
    include: {
      quotations: {
        include: { rfq: { select: { id: true, title: true, deadline: true } } },
        orderBy: { createdAt: 'desc' },
        take: 10,
      },
    },
  });
  if (!vendor) throw new Error('Vendor not found');
  if (!getVisibleNetworkLevels(role).includes(vendor.networkLevel)) {
    throw new Error('Vendor not found'); // 404, not 403 — don't leak existence of higher-tier vendors
  }
  return vendor;
}

/** Pending registrations visible to `role`, oldest first. */
export async function getPendingVendorRegistrations(role: UserRole) {
  const visibleLevels = getVisibleNetworkLevels(role);
  if (visibleLevels.length === 0) return [];

  return prisma.vendor.findMany({
    where: {
      status: 'PENDING_APPROVAL',
      networkLevel: { in: visibleLevels },
    },
    orderBy: { createdAt: 'asc' },
  });
}

export async function getVendorCategories() {
  const categories = await prisma.vendor.groupBy({
    by: ['category'],
    _count: { category: true },
    orderBy: { _count: { category: 'desc' } },
  });
  return categories.map(c => ({ category: c.category, count: c._count.category }));
}

// ─────────────────────────────────────────────
// WRITE
// ─────────────────────────────────────────────

/**
 * Public status lookup — no session/account exists for an applicant until
 * approval, so tracking happens by reference number (vendor id) OR email,
 * never by auth token. Returns only the minimal fields an applicant needs;
 * never leaks other applicants' data even if email lookup matches >1 row is
 * impossible today (GST is the unique constraint, not email), but we still
 * scope strictly to exact matches, not partial/fuzzy search.
 */
export async function getVendorApplicationStatus(params: { ref?: string; email?: string }) {
  const { ref, email } = params;
  if (!ref && !email) throw new Error('Provide a reference number or email to look up your application.');

  const vendor = ref
    ? await prisma.vendor.findUnique({ where: { id: ref } })
    : await prisma.vendor.findFirst({ where: { contactEmail: email }, orderBy: { createdAt: 'desc' } });

  if (!vendor || !vendor.registeredForRole) {
    // registeredForRole is null for admin-created vendors — those were
    // never a public application, so they're not a valid lookup target.
    throw new Error('No application found for that reference/email.');
  }

  return {
    id: vendor.id,
    companyName: vendor.companyName,
    status: vendor.status,
    networkLevel: vendor.networkLevel,
    industry: vendor.industry,
    routedTo: vendor.registeredForRole,
    rejectionReason: vendor.status === 'INACTIVE' ? vendor.rejectionReason : undefined,
    submittedAt: vendor.createdAt,
    reviewedAt: vendor.reviewedAt,
  };
}

async function assertGstUnique(gstNumber?: string) {
  if (!gstNumber) return;
  const existing = await prisma.vendor.findUnique({ where: { gstNumber } });
  if (existing) throw new Error('GST number already registered');
}

/**
 * createVendor — two explicit, auditable call sites (never inferred from role):
 *  - skipApproval: true  -> Admin/Officer "Add Vendor" flow. status: ACTIVE
 *    immediately, registeredForRole left null (never enters a review queue).
 *  - skipApproval: false -> public self-registration. status:
 *    PENDING_APPROVAL, registeredForRole derived from the submitted
 *    networkLevel so it routes to the correct reviewer queue.
 */
export async function createVendor(
  data: z.infer<typeof createVendorSchema>,
  opts: { skipApproval: boolean }
) {
  await assertGstUnique(data.gstNumber);

  return prisma.vendor.create({
    data: {
      companyName: data.companyName,
      gstNumber: data.gstNumber,
      category: data.category,
      contactName: data.contactName,
      contactEmail: data.contactEmail,
      contactPhone: data.contactPhone,
      address: data.address,
      status: opts.skipApproval ? 'ACTIVE' : 'PENDING_APPROVAL',
      rating: data.rating,
      location: data.location,
      notes: data.notes,
      networkLevel: data.networkLevel,
      industry: data.industry,
      registeredForRole: opts.skipApproval ? null : reviewerRoleForNetworkLevel(data.networkLevel),
    },
  });
}

export async function updateVendor(id: string, data: Partial<z.infer<typeof createVendorSchema>>) {
  return prisma.vendor.update({
    where: { id },
    data,
  });
}

export async function updateVendorStatus(id: string, status: VendorStatus) {
  return prisma.vendor.update({
    where: { id },
    data: { status },
  });
}

export async function deleteVendor(id: string) {
  return prisma.vendor.delete({
    where: { id },
  });
}

export async function updateVendorRating(id: string, rating: number) {
  return prisma.vendor.update({
    where: { id },
    data: { rating },
  });
}

// ─────────────────────────────────────────────
// APPROVAL ROUTING
// ─────────────────────────────────────────────

async function getPendingVendorOrThrow(id: string) {
  const vendor = await prisma.vendor.findUnique({ where: { id } });
  if (!vendor) throw new Error('Vendor not found');
  if (vendor.status !== 'PENDING_APPROVAL') throw new Error('Vendor registration is not pending approval');
  return vendor;
}

export class ForbiddenError extends Error {
  constructor(message = 'Insufficient permissions') {
    super(message);
    this.name = 'ForbiddenError';
  }
}

export async function approveVendorRegistration(id: string, reviewerId: string, reviewerRole: UserRole) {
  const vendor = await getPendingVendorOrThrow(id);
  if (!canReviewRegistration(reviewerRole, vendor.registeredForRole)) {
    throw new ForbiddenError('You are not permitted to approve this vendor registration.');
  }

  const updatedVendor = await prisma.vendor.update({
    where: { id },
    data: {
      status: 'ACTIVE',
      reviewedById: reviewerId,
      reviewedAt: new Date(),
    },
  });

  // Decision 0: a User account + login credentials are provisioned at
  // APPROVAL time, not at submission time (no account exists while a
  // registration is only PENDING_APPROVAL). Login resolves VENDOR users to
  // their Vendor row dynamically by matching contactEmail (see
  // auth.service.ts::loginUser) — no vendorId column needed here.
  let provisionedCredentials: { email: string; temporaryPassword: string } | null = null;
  const existingUser = await prisma.user.findUnique({ where: { email: vendor.contactEmail } });
  if (!existingUser) {
    const temporaryPassword = crypto.randomBytes(6).toString('base64url'); // 8-char, URL-safe
    const passwordHash = await bcrypt.hash(temporaryPassword, 12);
    await prisma.user.create({
      data: {
        name: vendor.contactName,
        email: vendor.contactEmail,
        passwordHash,
        role: 'VENDOR',
      },
    });
    provisionedCredentials = { email: vendor.contactEmail, temporaryPassword };
  }

  return { vendor: updatedVendor, provisionedCredentials };
}

export async function rejectVendorRegistration(
  id: string,
  reviewerId: string,
  reviewerRole: UserRole,
  reason?: string
) {
  const vendor = await getPendingVendorOrThrow(id);
  if (!canReviewRegistration(reviewerRole, vendor.registeredForRole)) {
    throw new ForbiddenError('You are not permitted to reject this vendor registration.');
  }

  return prisma.vendor.update({
    where: { id },
    data: {
      status: 'INACTIVE',
      reviewedById: reviewerId,
      reviewedAt: new Date(),
      rejectionReason: reason,
    },
  });
}
