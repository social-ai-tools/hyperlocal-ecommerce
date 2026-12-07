import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Search, Navigation, ShoppingBag } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { PIN_COORDS } from '../utils/geo';

export default function HomePage() {
  const { user, location, setLocation, refreshCart } = useAuth();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [stores, setStores] = useState([]);
  const [categoryId, setCategoryId] = useState('');
  const [q, setQ] = useState('');
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [pinInput, setPinInput] = useState(location.pincode || '302001');
  const [notice, setNotice] = useState('');

  const loadData = async () => {
    const [catRes, storeRes, prodRes] = await Promise.all([
      api.getCategories(),
      api.getNearbyStores(location.lat, location.lng),
      api.getProducts(location.lat, location.lng, { categoryId, q, onlyInStock }),
    ]);
    setCategories(catRes.categories || []);
    setStores(storeRes.stores || []);
    setProducts(prodRes.products || []);
  };

  useEffect(() => {
    loadData();
  }, [location.lat, location.lng, categoryId, q, onlyInStock]);

  const applyPin = () => {
    const preset = PIN_COORDS[pinInput.trim()];
    if (preset) {
      setLocation({ ...preset, pincode: pinInput.trim() });
      setNotice(`Location updated to ${preset.label} (PIN ${pinInput.trim()})`);
    } else {
      setNotice('Try demo PIN 302001, 302017, or 302019, or use browser GPS.');
    }
  };

  const detectGps = () => {
    if (!navigator.geolocation) {
      setNotice('Geolocation is unavailable in this browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ label: 'Current GPS Location', lat: Number(pos.coords.latitude.toFixed(4)), lng: Number(pos.coords.longitude.toFixed(4)), pincode: 'GPS' });
        setNotice('Detected current GPS coordinates.');
      },
      () => setNotice('Location permission denied. Using PIN lookup instead.')
    );
  };

  const handleAddToCart = async (productId) => {
    if (!user) {
      navigate('/login');
      return;
    }
    await api.addToCart(productId, 1);
    await refreshCart();
    setNotice('Item added to cart.');
  };

  const nearbyOpen = stores.filter((s) => s.within_radius && s.is_open);

  return (
    <main className="container" style={{ padding: '24px 16px 48px', display: 'grid', gap: 22 }}>
      {/* Hero + Location Bar (Modules 2 & 3) */}
      <section className="card" style={{ background: 'linear-gradient(135deg, #0f766e 0%, #115e59 100%)', color: '#ffffff', border: 'none' }}>
        <div style={{ display: 'grid', gap: 14 }}>
          <div>
            <span className="badge" style={{ background: 'rgba(255,255,255,0.18)', color: '#ffffff' }}>
              Hyperlocal Delivery Within 15 km
            </span>
            <h1 style={{ margin: '8px 0 4px', fontSize: '1.65rem' }}>Order Daily Essentials From Nearby Open Stores</h1>
            <p style={{ margin: 0, opacity: 0.9, fontSize: '0.95rem' }}>
              Enter your PIN code or share location to match with open neighborhood stores holding complete cart stock.
            </p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
            <input
              className="input"
              style={{ maxWidth: 200, color: '#0f172a' }}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="PIN (e.g. 302001)"
            />
            <button className="btn" onClick={applyPin}>
              <MapPin size={16} /> Find Nearby Stores
            </button>
            <button className="btn" onClick={detectGps}>
              <Navigation size={16} /> Use Current Location
            </button>
            <span style={{ fontSize: '0.85rem', opacity: 0.92 }}>
              {nearbyOpen.length} open store(s) within 15 km
            </span>
          </div>
        </div>
      </section>

      {notice && <div className="alert alert-info">{notice}</div>}

      {/* Nearby Stores Strip */}
      <section style={{ display: 'grid', gap: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Open Stores Nearest to You</h2>
          <Link to="/stores" style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.875rem' }}>View all stores &rarr;</Link>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
          {nearbyOpen.map((s) => (
            <div key={s.id} className="card" style={{ padding: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <strong>{s.name}</strong>
                <span className="badge badge-success">{s.distance_km} km</span>
              </div>
              <div style={{ fontSize: '0.83rem', color: 'var(--muted)', marginTop: 4 }}>{s.address} ({s.pincode})</div>
            </div>
          ))}
        </div>
      </section>

      {/* Catalog Filters & Products */}
      <section style={{ display: 'grid', gap: 14 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button className={`btn ${!categoryId ? 'btn-primary' : ''}`} onClick={() => setCategoryId('')}>All</button>
            {categories.map((c) => (
              <button key={c.id} className={`btn ${String(categoryId) === String(c.id) ? 'btn-primary' : ''}`} onClick={() => setCategoryId(c.id)}>
                {c.name}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
            <div style={{ position: 'relative' }}>
              <Search size={15} style={{ position: 'absolute', left: 10, top: 11, color: 'var(--muted)' }} />
              <input className="input" style={{ paddingLeft: 32, width: 220 }} placeholder="Search products..." value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem' }}>
              <input type="checkbox" checked={onlyInStock} onChange={(e) => setOnlyInStock(e.target.checked)} />
              In Stock Nearby Only
            </label>
          </div>
        </div>

        <div className="grid-cards">
          {products.map((p) => (
            <div key={p.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 12 }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 6 }}>
                  <span className="badge badge-muted">{p.category?.name}</span>
                  <span className={`badge ${p.nearby_store_count > 0 ? 'badge-success' : 'badge-danger'}`}>
                    {p.nearby_store_count > 0 ? `${p.nearby_store_count} store(s) nearby` : 'Out nearby'}
                  </span>
                </div>
                <Link to={`/products/${p.id}`}>
                  <h3 style={{ margin: '4px 0', fontSize: '1rem' }}>{p.name}</h3>
                </Link>
                <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--muted)' }}>{p.unit} &middot; {p.description}</p>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, borderTop: '1px solid var(--border)' }}>
                <strong style={{ fontSize: '1.05rem' }}>INR {p.price}</strong>
                <button className="btn btn-primary" disabled={p.nearby_store_count === 0} onClick={() => handleAddToCart(p.id)}>
                  <ShoppingBag size={15} /> Add
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
