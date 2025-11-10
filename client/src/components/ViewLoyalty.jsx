import React, { useEffect, useState } from 'react';
import { getAllUsers } from '../api';

export default function ViewLoyalty() {
  const [promos, setPromos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      try {
        // Fetch all users from the admin endpoint and collect loyalty_program entries
        const res = await getAllUsers();
        const users = res.data?.users || [];
        const collected = [];
        users.forEach((u) => {
          const loyalty = Array.isArray(u.loyalty_program) ? u.loyalty_program : [];
          if (!loyalty.length) return;
          const vendor = u.company_name || `${u.first_name || ''} ${u.last_name || ''}`.trim() || u.email || 'Vendor';
          loyalty.forEach((lp, idx) => {
            collected.push({
              id: `${u._id}-${idx}`,
              vendor,
              vendor_email: u.email,
              discount_rate: lp.discount_rate,
              promo_code: lp.promo_code,
              terms_conditions: lp.terms_conditions,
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
        </article>
      ))}
    </div>
  );
}
