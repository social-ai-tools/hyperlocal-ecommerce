import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    api.getOrders().then((r) => setOrders(r.orders || []));
  }, []);

  return (
    <main className="container" style={{ padding: '24px 16px', display: 'grid', gap: 14 }}>
      <h1 style={{ margin: 0 }}>My Orders</h1>
      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>Order #</th>
              <th>Assigned Store</th>
              <th>Distance</th>
              <th>Total</th>
              <th>Payment</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td><strong>{o.order_number}</strong></td>
                <td>{o.store?.name}</td>
                <td>{o.distance_km} km</td>
                <td>INR {o.total_amount}</td>
                <td><span className="badge badge-info">{o.payment?.method} ({o.payment?.status})</span></td>
                <td><span className={`badge ${o.status === 'delivered' ? 'badge-success' : o.status === 'canceled' ? 'badge-danger' : 'badge-warning'}`}>{o.status}</span></td>
                <td><Link to={`/orders/${o.id}`} className="btn">Track / Receipt</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
