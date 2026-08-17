import { Router, Request, Response } from 'express';
import {
  getAllVendors,
  getVendorById,
  createVendor,
  updateVendor,
  updateVendorStatus,
  deleteVendor,
  getVendorCategories,
  getPendingVendorRegistrations,
  approveVendorRegistration,
  rejectVendorRegistration,
  createVendorSchema,
  ForbiddenError,
} from './vendor.service';
import { authenticate, authorize } from '../../middleware/authenticate';
import { VendorStatus, VendorNetworkLevel, VendorIndustry } from '@prisma/client';

const router = Router();

// Apply auth middleware to all routes — network-level filtering below
// depends on req.user.role always being present.
router.use(authenticate);

// GET /api/v1/vendors
router.get('/', async (req: Request, res: Response) => {
  try {
    const status = req.query.status as VendorStatus | undefined;
    const category = req.query.category as string | undefined;
    const search = req.query.search as string | undefined;
    const networkLevel = req.query.networkLevel as VendorNetworkLevel | undefined;
    const industry = req.query.industry as VendorIndustry | undefined;

    const result = await getAllVendors(
      { status, category, search, networkLevel, industry },
      req.user!.role as any,
      req.user!.vendorId
    );
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/v1/vendors/categories
router.get('/categories', async (_req: Request, res: Response) => {
  try {
    const result = await getVendorCategories();
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/v1/vendors/pending — registrations awaiting approval, scoped to caller's role
router.get('/pending', authorize('ADMIN', 'PROCUREMENT_OFFICER', 'MANAGER'), async (req: Request, res: Response) => {
  try {
    const result = await getPendingVendorRegistrations(req.user!.role as any);
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/v1/vendors/:id
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const result = await getVendorById(req.params.id, req.user!.role as any);
    res.json(result);
  } catch (err: any) {
    res.status(404).json({ error: err.message });
  }
});

// POST /api/v1/vendors — Admin/Officer "Add Vendor": skips approval, ACTIVE immediately
router.post('/', authorize('ADMIN', 'PROCUREMENT_OFFICER'), async (req: Request, res: Response) => {
  try {
    const body = createVendorSchema.parse(req.body);
    const result = await createVendor(body, { skipApproval: true });
    res.status(201).json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// PUT /api/v1/vendors/:id
router.put('/:id', authorize('ADMIN', 'PROCUREMENT_OFFICER'), async (req: Request, res: Response) => {
  try {
    const body = createVendorSchema.partial().parse(req.body);
    const result = await updateVendor(req.params.id, body);
    res.json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// PATCH /api/v1/vendors/:id/status
router.patch('/:id/status', authorize('ADMIN', 'PROCUREMENT_OFFICER'), async (req: Request, res: Response) => {
  try {
    const status = req.body.status as VendorStatus;
    if (!status) {
      res.status(400).json({ error: 'Status is required' });
      return;
    }
    const result = await updateVendorStatus(req.params.id, status);
    res.json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// POST /api/v1/vendors/:id/approve
router.post('/:id/approve', authorize('ADMIN', 'PROCUREMENT_OFFICER', 'MANAGER'), async (req: Request, res: Response) => {
  try {
    const result = await approveVendorRegistration(req.params.id, req.user!.userId, req.user!.role as any);
    res.json(result);
  } catch (err: any) {
    if (err instanceof ForbiddenError) {
      res.status(403).json({ error: err.message });
      return;
    }
    res.status(400).json({ error: err.message });
  }
});
// POST /api/v1/vendors/:id/reject
router.post('/:id/reject', authorize('ADMIN', 'PROCUREMENT_OFFICER', 'MANAGER'), async (req: Request, res: Response) => {
  try {
    const reason = req.body?.reason as string | undefined;
    const result = await rejectVendorRegistration(req.params.id, req.user!.userId, req.user!.role as any, reason);
    res.json(result);
  } catch (err: any) {
    if (err instanceof ForbiddenError) {
      res.status(403).json({ error: err.message });
      return;
    }
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/v1/vendors/:id
router.delete('/:id', authorize('ADMIN'), async (req: Request, res: Response) => {
  try {
    await deleteVendor(req.params.id);
    res.json({ message: 'Vendor deleted successfully' });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
