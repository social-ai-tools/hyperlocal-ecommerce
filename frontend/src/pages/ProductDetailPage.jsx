import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function ProductDetailPage() {
  const { id } = useParams();
  const { user, location, refreshCart } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [qty, setQty] = useState(1);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api.getProductDetail(id, location.lat, location.lng).then(setData);
  }, [id, location.lat, location.lng]);

  if (!data?.product) {
    return <main className="container" style={{ padding: '24px 16px' }}>Loading product...</main>;
  }

  const add = async () => {
    if (!user) return navigate('/login');
    await api.addToCart(data.product.id, qty);
    await refreshCart();
    setMsg('Added to cart.');
  };

  return (
    <main className="container" style={{ padding: '24px 16px', display: 'grid', gap: 18 }}>
      <div className="card" style={{ display: 'grid', gap: 12 }}>
        <span className="badge badge-muted" style={{ width: 'fit-content' }}>{data.product.category?.name}</span>
        <h1 style={{ margin: 0 }}>{data.product.name}</h1>
        <p style={{ margin: 0, color: 'var(--muted)' }}>{data.product.unit} &middot; {data.product.description}</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
          <strong style={{ fontSize: '1.3rem' }}>INR {data.product.price}</strong>
          <input type="number" min={1} max={20} value={qty} onChange={(e) => setQty(Number(e.target.value))} className="input" style={{ width: 90 }} />
          <button className="btn btn-primary" onClick={add}>Add to Cart</button>
        </div>
        {msg && <div className="alert alert-success">{msg}</div>}
      </div>

      <div className="card table-wrap">
        <h2 style={{ marginTop: 0, fontSize: '1.05rem' }}>Stock Availability at Nearby Stores (&le; 15 km)</h2>
        <table>
          <thead>
            <tr><th>Store</th><th>Distance</th><th>Status</th><th>Available Stock</th></tr>
          </thead>
          <tbody>
            {data.store_availability.map((row) => (
              <tr key={row.store_id}>
                <td>{row.store_name}</td>
                <td>{row.distance_km} km</td>
                <td><span className={`badge ${row.is_open ? 'badge-success' : 'badge-danger'}`}>{row.is_open ? 'Open' : 'Closed'}</span></td>
                <td>{row.stock}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
