import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../services/api';

const STEPS = ['pending', 'confirmed', 'packing', 'out_for_delivery', 'delivered'];

export default function OrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [err, setErr] = useState('');

  const load = () => api.getOrderDetail(id).then((r) => setOrder(r.order));
  useEffect(() => { load(); }, [id]);

  if (!order) return <main className="container" style={{ padding: '24px 16px' }}>Loading order...</main>;

  const canCancel = ['pending', 'confirmed'].includes(order.status);
  const stepIdx = Math.max(0, STEPS.indexOf(order.status));
  const riderPct = order.status === 'canceled' ? 0 : [12, 24, 42, 72, 95][stepIdx];
  const etaMins = order.status === 'delivered' ? 0 : Math.max(2, Math.round((order.distance_km * 4 + 8) * (1 - stepIdx * 0.22)));
  const riderX = 60 + (riderPct / 100) * 440;
  const riderY = 120 - Math.sin((riderPct / 100) * Math.PI) * 52;

  const cancel = async () => {
    setErr('');
    try {
      const res = await api.cancelOrder(order.id);
      setOrder(res.order);
    } catch (e) {
      setErr(e.message);
    }
  };

  return (
    <main className="container" style={{ maxWidth: 880, padding: '24px 16px', display: 'grid', gap: 16 }}>
      <div className="card" style={{ background: 'linear-gradient(125deg, #064e3b, #0c831f)', color: '#fff', border: 'none', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
        <div>
          <span className="badge" style={{ background: 'rgba(255,255,255,0.2)', color: '#fff' }}>
            {order.status === 'delivered' ? 'Delivered' : order.status === 'canceled' ? 'Canceled' : `Order Confirmed · Arriving in ~${etaMins} mins`}
          </span>
          <h1 style={{ margin: '6px 0 2px' }}>Order {order.order_number}</h1>
          <div style={{ fontSize: '0.88rem', opacity: 0.9 }}>Fulfilled by {order.store?.name} ({order.distance_km} km away)</div>
        </div>
        {canCancel && <button className="btn btn-danger" onClick={cancel}>Cancel Order</button>}
      </div>
      {err && <div className="alert alert-error">{err}</div>}

      <section className="card">
        <h2 style={{ marginTop: 0, fontSize: '1rem' }}>Live Store-to-Door Delivery Map (Simulated Preview)</h2>
        <svg viewBox="0 0 560 175" style={{ width: '100%', maxHeight: 210, borderRadius: 12, border: '1px solid var(--border)', background: '#eef6f2', marginBottom: 12 }}>
          <line x1="0" y1="45" x2="560" y2="45" stroke="#d1dfd8" strokeWidth="6" />
          <line x1="0" y1="125" x2="560" y2="125" stroke="#d1dfd8" strokeWidth="6" />
          <path d="M 60 120 Q 280 18 500 120" fill="none" stroke="#94a3b8" strokeWidth="4" strokeDasharray="8 6" />
          <path d="M 60 120 Q 280 18 500 120" fill="none" stroke="#0c831f" strokeWidth="4" strokeDasharray={`${riderPct * 5.2} 600`} />
          <circle cx="60" cy="120" r="14" fill="#0f766e" /><text x="60" y="124" fill="#fff" fontSize="11" fontWeight="700" textAnchor="middle">S</text>
          <circle cx="500" cy="120" r="14" fill="#dc2626" /><text x="500" y="124" fill="#fff" fontSize="11" fontWeight="700" textAnchor="middle">H</text>
          {order.status !== 'canceled' && (
            <circle cx={riderX} cy={riderY} r="15" fill="#0c831f" stroke="#fff" strokeWidth="3" />
          )}
        </svg>
        {order.status === 'canceled' ? (
          <div className="alert alert-error">Order Canceled</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 8 }}>
            {STEPS.map((st, idx) => (
              <div key={st} style={{
                padding: '10px 12px',
                borderRadius: 8,
                border: '1px solid var(--border)',
                background: idx <= stepIdx ? '#dcfce7' : 'var(--surface-alt)',
                fontWeight: idx <= stepIdx ? 700 : 500,
                fontSize: '0.82rem',
                textAlign: 'center',
              }}>
                {st.replaceAll('_', ' ').toUpperCase()}
              </div>
            ))}
          </div>
        )}
      </section>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
        <section className="card">
          <h3 style={{ marginTop: 0 }}>Assigned Store &amp; Delivery</h3>
          <p><strong>{order.store?.name}</strong> ({order.distance_km} km away)</p>
          <p style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>Deliver to: {order.address?.street}, {order.address?.city} ({order.address?.pincode})</p>
          <p style={{ fontSize: '0.85rem' }}>
            Rider: {order.delivery?.delivery_person_name || 'Awaiting assignment'} {order.delivery?.delivery_person_phone ? `(${order.delivery.delivery_person_phone})` : ''}
          </p>
        </section>

        <section className="card">
          <h3 style={{ marginTop: 0 }}>Payment Receipt</h3>
          <p>Method: <strong>{order.payment?.method}</strong></p>
          <p>Status: <span className={`badge ${order.payment?.status === 'paid' ? 'badge-success' : 'badge-warning'}`}>{order.payment?.status}</span></p>
          {order.payment?.transaction_ref && <p>Ref: <code>{order.payment.transaction_ref}</code></p>}
          <p>Amount: <strong>INR {order.total_amount}</strong></p>
        </section>
      </div>

      <section className="card table-wrap">
        <h3 style={{ marginTop: 0 }}>Items</h3>
        <table>
          <thead><tr><th>Item</th><th>Qty</th><th>Unit Price</th><th>Total</th></tr></thead>
          <tbody>
            {order.items?.map((i) => (
              <tr key={i.id}><td>{i.product_name}</td><td>{i.quantity}</td><td>INR {i.unit_price}</td><td>INR {i.line_total}</td></tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}
