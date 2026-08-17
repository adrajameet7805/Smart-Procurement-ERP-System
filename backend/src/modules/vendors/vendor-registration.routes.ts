import { Router, Request, Response } from 'express';
import { createVendor, registerVendorSchema, getVendorApplicationStatus } from './vendor.service';
import { reviewerRoleForNetworkLevel } from '../../utils/vendorAccess';

// Deliberately NOT behind `authenticate` — this is the public "Apply as a
// Vendor" flow. No account exists yet, so there is nothing to authenticate.
// Every write here goes through createVendor(..., { skipApproval: false }),
// which unconditionally lands the vendor in PENDING_APPROVAL and sets
// registeredForRole — it can never bypass the review queue from this route.
const router = Router();

// POST /api/v1/vendor-applications
router.post('/', async (req: Request, res: Response) => {
  try {
    const body = registerVendorSchema.parse(req.body);
    const vendor = await createVendor(body, { skipApproval: false });
    res.status(201).json({
      id: vendor.id,
      companyName: vendor.companyName,
      status: vendor.status,
      routedTo: reviewerRoleForNetworkLevel(vendor.networkLevel),
      message:
        vendor.networkLevel === 'MANAGER'
          ? 'Your application has been routed to the Manager review queue.'
          : 'Your application has been routed to the Procurement Officer review queue.',
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// GET /api/v1/vendor-applications/status?ref=<vendorId>  OR  ?email=<contactEmail>
// Public tracking — no login exists yet, so status is looked up by
// reference number or email, never by session.
router.get('/status', async (req: Request, res: Response) => {
  try {
    const ref = req.query.ref as string | undefined;
    const email = req.query.email as string | undefined;
    const result = await getVendorApplicationStatus({ ref, email });
    res.json(result);
  } catch (err: any) {
    res.status(404).json({ error: err.message });
  }
});

export default router;
