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
  const [gpsLoading, setGpsLoading] = useState(false);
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

  const applyPin = (customPin) => {
    const code = (customPin ?? pinInput).trim();
    setPinInput(code);
    const preset = PIN_COORDS[code];
    if (preset) {
      setLocation({ ...preset, pincode: code });
      setNotice(`Location updated to ${preset.label} (PIN ${code}).`);
      return;
    }
    if (/^\d{6}$/.test(code)) {
      const offset = ((Number(code.slice(-2)) % 10) - 5) * 0.008;
      setLocation({
        label: `Area PIN ${code}`,
        lat: Number((26.9124 + offset).toFixed(4)),
        lng: Number((75.7873 + offset).toFixed(4)),
        pincode: code,
      });
      setNotice(`Calculated Haversine distances for PIN ${code}.`);
      return;
    }
    setNotice('Enter a valid 6-digit PIN (e.g. 302001, 302017, or 302019).');
  };

  const detectGps = () => {
    setGpsLoading(true);
    const fallback = (reason) => {
      setGpsLoading(false);
      setLocation({ label: 'Jaipur Central (GPS Fallback)', lat: 26.9052, lng: 75.7928, pincode: 'GPS' });
      setNotice(`${reason} Using coordinates (26.9052, 75.7928) within 15 km.`);
    };
    if (!navigator.geolocation) return fallback('Browser geolocation unavailable.');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsLoading(false);
        setLocation({ label: 'Live GPS Location', lat: Number(pos.coords.latitude.toFixed(4)), lng: Number(pos.coords.longitude.toFixed(4)), pincode: 'GPS' });
        setNotice('Detected current GPS coordinates.');
      },
      () => fallback('Browser GPS permission blocked on HTTP.'),
      { timeout: 3000 }
    );
  };

  const handleAddToCart = async (productId) => {
    if (!user) return navigate('/login');
    await api.addToCart(productId, 1);
    await refreshCart();
    setNotice('Item added to cart.');
  };

  const nearbyOpen = stores.filter((s) => s.within_radius && s.is_open);

  return (
    <main className="container" style={{ padding: '24px 16px 48px', display: 'grid', gap: 22 }}>
      <section
        className="card"
        style={{
          background: 'radial-gradient(circle at 85% 20%, rgba(16, 185, 129, 0.42), transparent 45%), linear-gradient(125deg, #052e2b 0%, #0f5132 52%, #0c831f 100%)',
          color: '#ffffff',
          border: 'none',
          borderRadius: 20,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 20,
          alignItems: 'center',
        }}
      >
        <div style={{ display: 'grid', gap: 14 }}>
          <div>
            <span className="badge" style={{ background: 'rgba(255,255,255,0.2)', color: '#ffffff' }}>
              12–18 Min Hyperlocal Delivery · 15 km Radius
            </span>
            <h1 style={{ margin: '8px 0 4px', fontSize: '1.75rem' }}>Groceries &amp; Daily Essentials From Stores Next Door</h1>
            <p style={{ margin: 0, opacity: 0.92, fontSize: '0.95rem' }}>
              Enter your PIN code or share location to match with open neighborhood stores holding complete cart stock.
            </p>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.14)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.26)', borderRadius: 14, padding: 14, display: 'grid', gap: 10 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
              <input className="input" style={{ maxWidth: 190, color: '#0f172a', fontWeight: 700 }} value={pinInput} onChange={(e) => setPinInput(e.target.value)} placeholder="PIN (e.g. 302001)" />
              <button type="button" className="btn btn-primary" onClick={() => applyPin()}>
                <MapPin size={16} /> Find Nearby Stores
              </button>
              <button type="button" className="btn" onClick={detectGps}>
                <Navigation size={16} /> {gpsLoading ? 'Detecting GPS...' : 'Use Browser GPS'}
              </button>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, fontSize: '0.82rem' }}>
              {['302001', '302017', '302019'].map((p) => (
                <button key={p} type="button" className="btn" style={{ padding: '4px 10px', fontSize: '0.76rem' }} onClick={() => applyPin(p)}>
                  {p} · {PIN_COORDS[p].label.split(',')[0]}
                </button>
              ))}
              <span style={{ alignSelf: 'center', marginLeft: 6 }}>{nearbyOpen.length} open store(s) within 15 km</span>
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <img src="/assets/hero-grocery.svg" alt="Local grocery delivery" style={{ width: '100%', maxWidth: 320, borderRadius: 16 }} />
        </div>
      </section>

      {notice && <div className="alert alert-info">{notice}</div>}

      <section style={{ display: 'grid', gap: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Open Stores Nearest to You ({nearbyOpen.length})</h2>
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
                <Link to={`/products/${p.id}`} style={{ display: 'block', background: '#f4f7f6', borderRadius: 12, padding: 12, marginBottom: 10, textAlign: 'center' }}>
                  <img src={p.image_url || '/assets/basmati-rice.svg'} alt={p.name} style={{ width: '100%', height: 170, objectFit: 'contain' }} />
                </Link>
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
                <strong>INR {p.price}</strong>
                <button className="btn btn-primary" disabled={p.nearby_store_count === 0} onClick={() => handleAddToCart(p.id)}>
                  <ShoppingBag size={15} /> ADD
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
