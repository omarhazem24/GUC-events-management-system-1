import React, { useEffect, useState } from 'react';
import { getAllUsers, approveLoyaltyProgram, rejectLoyaltyProgram } from '../api';
import useAuth from '../hooks/useAuth';

export default function ViewLoyalty() {
  const { user: authUser } = useAuth();
  const [promos, setPromos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      try {
        // Fetch all users from the admin endpoint and collect loyalty_program entries
        const res = await getAllUsers();
        const users = res.data?.users || [];
        const collected = [];
        const role = authUser?.role || (authUser && authUser.role) || '';
        const isAdminView = ['Admin', 'Events Office'].includes(role);
        users.forEach((u) => {
          const loyalty = Array.isArray(u.loyalty_program) ? u.loyalty_program : [];
          if (!loyalty.length) return;
          const vendor = u.company_name || `${u.first_name || ''} ${u.last_name || ''}`.trim() || u.email || 'Vendor';
          loyalty.forEach((lp, idx) => {
            const status = (lp.status || '').toString().toLowerCase();
            // normal users only see approved promos; admins/events office see pending and approved only
            const allowedForRegular = new Set(['approved', 'accepted']);
            const allowedForAdmin = new Set(['approved', 'accepted', 'pending']);
            if (!isAdminView) {
              if (!allowedForRegular.has(status)) return;
            } else {
              if (!allowedForAdmin.has(status)) return;
            }
            collected.push({
              id: `${u._id}-${idx}`,
              vendor,
              vendor_email: u.email,
              discount_rate: lp.discount_rate,
              promo_code: lp.promo_code,
              terms_conditions: lp.terms_conditions,
              status: lp.status || 'Unknown',
              user_id: u._id,
              loyaltyId: lp._id ? lp._id.toString() : undefined,
            });
          });
        });
        if (mounted) setPromos(collected);
      } catch (err) {
        console.error(err);
        if (mounted) setError('Failed to load promo codes');
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => { mounted = false };
  }, []);

  if (loading) {
    return (
      <div className="trips-loading" style={{ gridColumn: '1 / -1' }}>
        <div className="trips-skeleton" />
        <div className="trips-skeleton" />
        <div className="trips-skeleton" />
      </div>
    );
  }

  if (error) return <div className="trips-empty" style={{ gridColumn: '1 / -1' }}>{error}</div>;

  if (!promos.length) return <div className="trips-empty" style={{ gridColumn: '1 / -1' }}><h3>No Promo Codes</h3><p>There are currently no loyalty promo codes available.</p></div>;

  return (
    <div className="trips-list" style={{ gridColumn: '1 / -1' }}>
      {promos.map((p) => (
        <article key={p.id} className="trip-details">
          <h4>{p.promo_code} — {p.vendor}</h4>
          <p><strong>Vendor:</strong> {p.vendor} {p.vendor_email ? `(${p.vendor_email})` : ''}</p>
          <p><strong>Discount:</strong> {p.discount_rate}%</p>
          <p><strong>Terms:</strong> {p.terms_conditions}</p>
          {(['Admin', 'Events Office'].includes(authUser?.role)) && (
            <p><strong>Status:</strong> {p.status}</p>
          )}
          {(['Admin', 'Events Office'].includes(authUser?.role)) && p.status?.toString().toLowerCase() === 'pending' && (
            <div style={{ marginTop: 8 }}>
              <button
                className="trips-btn primary"
                disabled={actionLoading}
                onClick={async () => {
                  setActionLoading(true);
                  try {
                    await approveLoyaltyProgram({ user_id: p.user_id, promo_code: p.loyaltyId || p.promo_code });
                    // reload
                    const res = await getAllUsers();
                    const users = res.data?.users || [];
                    // rebuild promos quickly by reusing the effect logic
                    const collected = [];
                    const isAdminView = true;
                    users.forEach((u) => {
                      const loyalty = Array.isArray(u.loyalty_program) ? u.loyalty_program : [];
                      if (!loyalty.length) return;
                      const vendor = u.company_name || `${u.first_name || ''} ${u.last_name || ''}`.trim() || u.email || 'Vendor';
                      loyalty.forEach((lp, idx) => {
                        const status = (lp.status || '').toString().toLowerCase();
                        if (!isAdminView && status !== 'approved' && status !== 'accepted') return;
                        collected.push({
                          id: `${u._id}-${idx}`,
                          vendor,
                          vendor_email: u.email,
                          discount_rate: lp.discount_rate,
                          promo_code: lp.promo_code,
                          terms_conditions: lp.terms_conditions,
                          status: lp.status || 'Unknown',
                          user_id: u._id,
                          loyaltyId: lp._id ? lp._id.toString() : undefined,
                        });
                      });
                    });
                    setPromos(collected);
                  } catch (err) {
                    console.error(err);
                  } finally {
                    setActionLoading(false);
                  }
                }}
              >
                Accept
              </button>
              <button
                className="trips-btn danger"
                disabled={actionLoading}
                onClick={async () => {
                  setActionLoading(true);
                  try {
                    await rejectLoyaltyProgram({ user_id: p.user_id, promo_code: p.loyaltyId || p.promo_code });
                    const res = await getAllUsers();
                    const users = res.data?.users || [];
                    const collected = [];
                    const isAdminView = true;
                    users.forEach((u) => {
                      const loyalty = Array.isArray(u.loyalty_program) ? u.loyalty_program : [];
                      if (!loyalty.length) return;
                      const vendor = u.company_name || `${u.first_name || ''} ${u.last_name || ''}`.trim() || u.email || 'Vendor';
                      loyalty.forEach((lp, idx) => {
                        const status = (lp.status || '').toString().toLowerCase();
                        if (!isAdminView && status !== 'approved' && status !== 'accepted') return;
                        collected.push({
                          id: `${u._id}-${idx}`,
                          vendor,
                          vendor_email: u.email,
                          discount_rate: lp.discount_rate,
                          promo_code: lp.promo_code,
                          terms_conditions: lp.terms_conditions,
                          status: lp.status || 'Unknown',
                          user_id: u._id,
                          loyaltyId: lp._id ? lp._id.toString() : undefined,
                        });
                      });
                    });
                    setPromos(collected);
                  } catch (err) {
                    console.error(err);
                  } finally {
                    setActionLoading(false);
                  }
                }}
              >
                Reject
              </button>
            </div>
          )}
        </article>
      ))}
    </div>
  );
}
