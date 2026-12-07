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
  const stepIdx = STEPS.indexOf(order.status);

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
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
        <h1 style={{ margin: 0 }}>Order {order.order_number}</h1>
        {canCancel && <button className="btn btn-danger" onClick={cancel}>Cancel Order</button>}
      </div>
      {err && <div className="alert alert-error">{err}</div>}

      {/* Progress Tracker */}
      <section className="card">
        <h2 style={{ marginTop: 0, fontSize: '1rem' }}>Live Fulfillment Status</h2>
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
