import React, { useState } from 'react';
import { registerVendorApplication, getVendorApplicationStatus as mockGetStatus } from '../db/mockDb';
import { ShieldAlert, CheckCircle2, Building2, Mail, Briefcase, Store, Search, Clock, XCircle, User as UserIcon } from 'lucide-react';
import { VendorNetworkLevel, VendorIndustry } from '../types';
import { NETWORK_LEVEL_LABELS, INDUSTRY_LABELS, reviewerRoleForNetworkLevel } from '../utils/vendorAccess';

interface VendorRegistrationProps {
  backendMode: boolean;
  onBackToLogin: () => void;
}

type Mode = 'APPLY' | 'TRACK';

interface ApplicationStatus {
  id: string;
  companyName: string;
  status: 'PENDING_APPROVAL' | 'ACTIVE' | 'INACTIVE' | 'BLACKLISTED';
  networkLevel: VendorNetworkLevel;
  industry: VendorIndustry;
  routedTo: string;
  rejectionReason?: string;
}

const validateEmail = (input: string) => /\S+@\S+\.\S+/.test(input);

export const VendorRegistration: React.FC<VendorRegistrationProps> = ({ backendMode, onBackToLogin }) => {
  const [mode, setMode] = useState<Mode>('APPLY');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Apply form fields
  const [companyName, setCompanyName] = useState('');
  const [gst, setGst] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [category, setCategory] = useState('IT');
  const [industry, setIndustry] = useState<VendorIndustry>('IT');
  const [networkLevel, setNetworkLevel] = useState<VendorNetworkLevel>('OFFICER');
  const [submittedRef, setSubmittedRef] = useState<{ id: string; routedTo: string; companyName: string } | null>(null);

  // Track form fields — no session exists yet, so lookup is by reference
  // number or email, not by any logged-in identity.
  const [trackRef, setTrackRef] = useState('');
  const [trackEmail, setTrackEmail] = useState('');
  const [trackResult, setTrackResult] = useState<ApplicationStatus | null>(null);

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (companyName.trim().length < 2) {
      setErrorMsg('Company name must be at least 2 characters.');
      return;
    }
    if (!validateEmail(contactEmail)) {
      setErrorMsg('Please enter a valid contact email address.');
      return;
    }

    setLoading(true);
    try {
      if (backendMode) {
        const { api } = await import('../api/client');
        const result = await api.applyAsVendor({
          companyName,
          gstNumber: gst || undefined,
          category,
          contactName,
          contactEmail,
          contactPhone: contactPhone || undefined,
          networkLevel,
          industry,
        });
        setSubmittedRef({ id: result.id, routedTo: result.routedTo, companyName: result.companyName });
      } else {
        const created = registerVendorApplication({
          companyName,
          gstNumber: gst || `PENDING-${Date.now()}`,
          category,
          contactEmail,
          rating: 0,
          location: 'Maharashtra',
          networkLevel,
          industry,
        });
        setSubmittedRef({
          id: created.id,
          routedTo: created.registeredForRole || reviewerRoleForNetworkLevel(networkLevel),
          companyName: created.companyName,
        });
      }
      setCompanyName('');
      setGst('');
      setContactName('');
      setContactEmail('');
      setContactPhone('');
      setCategory('IT');
      setIndustry('IT');
      setNetworkLevel('OFFICER');
    } catch (err: any) {
      setErrorMsg(err.message || 'Application failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleTrackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setTrackResult(null);

    if (!trackRef.trim() && !validateEmail(trackEmail)) {
      setErrorMsg('Enter your reference number, or a valid email address.');
      return;
    }

    setLoading(true);
    try {
      if (backendMode) {
        const { api } = await import('../api/client');
        const result = await api.getVendorApplicationStatus({
          ref: trackRef.trim() || undefined,
          email: !trackRef.trim() ? trackEmail.trim() : undefined,
        });
        setTrackResult(result);
      } else {
        const vendor = mockGetStatus({
          ref: trackRef.trim() || undefined,
          email: !trackRef.trim() ? trackEmail.trim() : undefined,
        });
        if (!vendor) {
          setErrorMsg('No application found for that reference/email.');
        } else {
          setTrackResult({
            id: vendor.id,
            companyName: vendor.companyName,
            status: vendor.status,
            networkLevel: vendor.networkLevel,
            industry: vendor.industry,
            routedTo: vendor.registeredForRole || reviewerRoleForNetworkLevel(vendor.networkLevel),
            rejectionReason: vendor.rejectionReason,
          });
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'No application found for that reference/email.');
    } finally {
      setLoading(false);
    }
  };

  const statusBadge = (status: ApplicationStatus['status']) => {
    switch (status) {
      case 'PENDING_APPROVAL':
        return <span className="badge badge-warning" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}><Clock size={12} /> Pending Review</span>;
      case 'ACTIVE':
        return <span className="badge badge-success" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}><CheckCircle2 size={12} /> Approved</span>;
      case 'INACTIVE':
        return <span className="badge badge-danger" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}><XCircle size={12} /> Rejected</span>;
      default:
        return <span className="badge badge-danger">{status}</span>;
    }
  };

  return (
    <div className="auth-shell">
      {/* LEFT — Brand / ledger visual panel (shared shell with AuthScreen) */}
      <div className="auth-visual">
        <div className="auth-visual-mark">
          <div className="auth-visual-seal">
            <ShieldAlert size={17} />
          </div>
          <span>Smart Procurement<br />ERP System</span>
        </div>
        <div>
          <h1 className="auth-visual-headline">
            Join a vendor network built on transparency and audit.
          </h1>
          <p className="auth-visual-sub">
            No account needed to apply. Tell us about your company and we'll route your
            application to the right review queue — Procurement Officer or Manager,
            depending on the network tier you select.
          </p>
        </div>
      </div>

      {/* RIGHT — Form panel */}
      <div className="auth-form-panel">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              className={`btn btn-sm ${mode === 'APPLY' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => { setMode('APPLY'); setErrorMsg(null); }}
              type="button"
            >
              Apply as a Vendor
            </button>
            <button
              className={`btn btn-sm ${mode === 'TRACK' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => { setMode('TRACK'); setErrorMsg(null); setTrackResult(null); }}
              type="button"
            >
              Track My Application
            </button>
          </div>

          {errorMsg && (
            <div style={{ padding: '0.75rem 1rem', backgroundColor: 'rgba(220, 38, 38, 0.08)', border: '1px solid rgba(220, 38, 38, 0.2)', borderRadius: '8px', color: 'var(--danger)', fontSize: '0.85rem' }}>
              {errorMsg}
            </div>
          )}

          {/* MODE: APPLY */}
          {mode === 'APPLY' && (
            submittedRef ? (
              <div style={{
                display: 'flex', flexDirection: 'column', gap: '0.5rem',
                padding: '1rem', backgroundColor: 'var(--success-bg)',
                border: '1px solid rgba(5, 150, 105, 0.15)', borderRadius: '8px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--success)', fontWeight: 600 }}>
                  <CheckCircle2 size={16} /> Application Received
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-main)' }}>
                  Your application for <strong>{submittedRef.companyName}</strong> has been routed to the{' '}
                  <strong>{submittedRef.routedTo === 'MANAGER' ? 'Manager' : 'Procurement Officer'}</strong> review queue.
                </p>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Save your reference number to check status later — no account exists until you're approved:
                </p>
                <code style={{ fontSize: '0.85rem', padding: '0.35rem 0.6rem', backgroundColor: 'var(--bg-main)', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
                  {submittedRef.id}
                </code>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                  <button className="btn btn-secondary btn-sm" onClick={() => { setTrackRef(submittedRef.id); setMode('TRACK'); setSubmittedRef(null); }}>
                    Track This Application
                  </button>
                  <button className="btn btn-secondary btn-sm" onClick={onBackToLogin}>
                    Back to Sign In
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleApplySubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 600, marginBottom: '0.25rem' }}>
                    Apply to Join Our Vendor Network
                  </h2>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    Submit your company details below. No login required.
                  </p>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Building2 size={14} /> Company Name
                  </label>
                  <input
                    type="text" className="form-control" placeholder="e.g. Apex Industrial Supplies"
                    value={companyName} onChange={(e) => setCompanyName(e.target.value)}
                    required disabled={loading}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">GSTIN (optional)</label>
                  <input
                    type="text" className="form-control" placeholder="e.g. 27AAAAA1111A1Z1"
                    value={gst} onChange={(e) => setGst(e.target.value)}
                    disabled={loading}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <UserIcon size={14} /> Contact Name
                    </label>
                    <input
                      type="text" className="form-control" placeholder="Contact person"
                      value={contactName} onChange={(e) => setContactName(e.target.value)}
                      required disabled={loading}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Mail size={14} /> Contact Email
                    </label>
                    <input
                      type="email" className="form-control" placeholder="sales@company.com"
                      value={contactEmail} onChange={(e) => setContactEmail(e.target.value)}
                      required disabled={loading}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Briefcase size={14} /> Industry
                    </label>
                    <select
                      className="form-select" value={industry}
                      onChange={(e) => setIndustry(e.target.value as VendorIndustry)}
                      disabled={loading}
                    >
                      {Object.entries(INDUSTRY_LABELS).map(([key, label]) => (
                        <option key={key} value={key}>{label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Store size={14} /> Network Tier
                    </label>
                    <select
                      className="form-select" value={networkLevel}
                      onChange={(e) => setNetworkLevel(e.target.value as VendorNetworkLevel)}
                      disabled={loading}
                    >
                      <option value="OFFICER">{NETWORK_LEVEL_LABELS.OFFICER}</option>
                      <option value="MANAGER">{NETWORK_LEVEL_LABELS.MANAGER}</option>
                    </select>
                  </div>
                </div>

                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '-0.5rem' }}>
                  Your application will be routed to the {networkLevel === 'MANAGER' ? 'Manager' : 'Procurement Officer'} review queue based on the Network Tier selected above.
                </p>

                <button type="submit" className="btn btn-primary" style={{ marginTop: '0.5rem', width: '100%' }} disabled={loading}>
                  {loading ? 'Submitting...' : 'Submit Application'}
                </button>

                <div style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                  Already have an account?{' '}
                  <span onClick={onBackToLogin} style={{ color: 'var(--primary)', cursor: 'pointer', fontWeight: 600 }}>
                    Sign In
                  </span>
                </div>
              </form>
            )
          )}

          {/* MODE: TRACK — no session exists, so lookup is by reference or email */}
          {mode === 'TRACK' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 600, marginBottom: '0.25rem' }}>
                  Track Your Application
                </h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  Look up your application status by reference number or the email you applied with.
                </p>
              </div>

              <form onSubmit={handleTrackSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Reference Number</label>
                  <input
                    type="text" className="form-control" placeholder="e.g. v-1699999999999"
                    value={trackRef} onChange={(e) => setTrackRef(e.target.value)}
                    disabled={loading}
                  />
                </div>
                <div style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)' }}>— or —</div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Mail size={14} /> Email Used to Apply
                  </label>
                  <input
                    type="email" className="form-control" placeholder="sales@company.com"
                    value={trackEmail} onChange={(e) => setTrackEmail(e.target.value)}
                    disabled={loading || !!trackRef.trim()}
                  />
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }} disabled={loading}>
                  <Search size={14} /> {loading ? 'Looking up...' : 'Check Status'}
                </button>
              </form>

              {trackResult && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', padding: '1rem', backgroundColor: 'var(--bg-main)', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong>{trackResult.companyName}</strong>
                    {statusBadge(trackResult.status)}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {NETWORK_LEVEL_LABELS[trackResult.networkLevel]} · {INDUSTRY_LABELS[trackResult.industry]}
                  </div>
                  {trackResult.status === 'PENDING_APPROVAL' && (
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-main)' }}>
                      Awaiting review in the {trackResult.routedTo === 'MANAGER' ? 'Manager' : 'Procurement Officer'} queue.
                    </p>
                  )}
                  {trackResult.status === 'ACTIVE' && (
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-main)' }}>
                      Approved! Check your email for login credentials, or contact support if you haven't received them.
                    </p>
                  )}
                  {trackResult.status === 'INACTIVE' && (
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-main)' }}>
                      This application was not approved{trackResult.rejectionReason ? `: ${trackResult.rejectionReason}` : '.'}
                    </p>
                  )}
                </div>
              )}

              <div style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                <span onClick={onBackToLogin} style={{ color: 'var(--primary)', cursor: 'pointer', fontWeight: 600 }}>
                  Back to Sign In
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
