import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, CreditCard, Store } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function CheckoutPage() {
  const { user, cart, refreshUser, refreshCart } = useAuth();
  const navigate = useNavigate();
  const addresses = user?.addresses || [];
  const [addressId, setAddressId] = useState(addresses[0]?.id || '');
  const [storeMatch, setStoreMatch] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [upiApp, setUpiApp] = useState('PhonePe');
  const [newAddr, setNewAddr] = useState({ label: 'New Address', street: '', city: 'Jaipur', pincode: '302001', latitude: 26.9124, longitude: 75.7873 });
  const [showAddrForm, setShowAddrForm] = useState(addresses.length === 0);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!addressId && addresses.length > 0) setAddressId(addresses[0].id);
  }, [addresses.length]);

  useEffect(() => {
    if (!addressId || cart.items.length === 0) return;
    setError('');
    api.previewStore(addressId)
      .then((res) => setStoreMatch(res))
      .catch((err) => {
        setStoreMatch({ eligible: false, message: err.message });
      });
  }, [addressId, cart.items.length]);

  const saveNewAddress = async (e) => {
    e.preventDefault();
    const res = await api.addAddress({ ...newAddr, is_default: true });
    await refreshUser();
    setAddressId(res.address.id);
    setShowAddrForm(false);
  };

  const placeOrder = async () => {
    setError('');
    try {
      const res = await api.checkout(addressId, paymentMethod);
      await refreshCart();
      navigate(`/orders/${res.order.id}`);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="container" style={{ maxWidth: 820, padding: '24px 16px', display: 'grid', gap: 16 }}>
      <h1 style={{ margin: 0 }}>Checkout &amp; Nearest Store Routing</h1>
      {error && <div className="alert alert-error">{error}</div>}

      {/* Step 1: Address */}
      <section className="card" style={{ display: 'grid', gap: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0, fontSize: '1.05rem' }}>1. Delivery Address</h2>
          <button className="btn" onClick={() => setShowAddrForm(!showAddrForm)}>+ Add Address</button>
        </div>
        {addresses.map((a) => (
          <label key={a.id} style={{ display: 'flex', gap: 10, padding: 10, border: '1px solid var(--border)', borderRadius: 8, cursor: 'pointer' }}>
            <input type="radio" name="addr" checked={Number(addressId) === a.id} onChange={() => setAddressId(a.id)} />
            <div>
              <strong>{a.label}</strong> &middot; {a.street}, {a.city} ({a.pincode})
              <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>Coords: {a.latitude}, {a.longitude}</div>
            </div>
          </label>
        ))}

        {showAddrForm && (
          <form onSubmit={saveNewAddress} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 8, paddingTop: 8 }}>
            <input className="input" placeholder="Label" required value={newAddr.label} onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })} />
            <input className="input" placeholder="Street Address" required value={newAddr.street} onChange={(e) => setNewAddr({ ...newAddr, street: e.target.value })} />
            <input className="input" placeholder="PIN Code" required value={newAddr.pincode} onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value })} />
            <input className="input" type="number" step="any" placeholder="Latitude" required value={newAddr.latitude} onChange={(e) => setNewAddr({ ...newAddr, latitude: e.target.value })} />
            <input className="input" type="number" step="any" placeholder="Longitude" required value={newAddr.longitude} onChange={(e) => setNewAddr({ ...newAddr, longitude: e.target.value })} />
            <button className="btn btn-primary" type="submit">Save Address</button>
          </form>
        )}
      </section>

      {/* Step 2: Nearest Eligible Store */}
      <section className="card" style={{ display: 'grid', gap: 8 }}>
        <h2 style={{ margin: 0, fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Store size={18} /> 2. Automatic Nearest Store Match (Haversine &le; 15 km + Full Cart Stock)
        </h2>
        {storeMatch?.eligible ? (
          <div className="alert alert-success" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <CheckCircle2 size={18} />
            <span>
              Assigned Store: <strong>{storeMatch.store.name}</strong> ({storeMatch.distance_km} km away) &mdash; all cart items verified in stock.
            </span>
          </div>
        ) : (
          <div className="alert alert-warning">
            {storeMatch?.message || 'Select an address to detect the nearest eligible store.'}
          </div>
        )}
      </section>

      {/* Step 3: Payment */}
      <section className="card" style={{ display: 'grid', gap: 10 }}>
        <h2 style={{ margin: 0, fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: 8 }}>
          <CreditCard size={18} /> 3. Payment Method
        </h2>
        <label style={{ display: 'flex', gap: 10, padding: 10, border: '1px solid var(--border)', borderRadius: 8 }}>
          <input type="radio" name="pay" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} />
          <div><strong>Cash on Delivery (COD)</strong><div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>Pay at doorstep upon order arrival.</div></div>
        </label>
        <label style={{ display: 'flex', gap: 10, padding: 10, border: '1px solid var(--border)', borderRadius: 8 }}>
          <input type="radio" name="pay" checked={paymentMethod === 'online_simulated'} onChange={() => setPaymentMethod('online_simulated')} />
          <div>
            <strong>Online Payment (UPI QR Scanner / PhonePe / Paytm)</strong>
            <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>Academic Simulation Mode: Instant UPI verification &amp; receipt without charging real money.</div>
          </div>
        </label>
        {paymentMethod === 'online_simulated' && (
          <div style={{ background: '#f8fafc', border: '1px solid var(--border)', borderRadius: 12, padding: 14, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, alignItems: 'center' }}>
            <div style={{ textAlign: 'center' }}>
              <svg width="110" height="110" viewBox="0 0 120 120" style={{ background: '#fff', padding: 6, border: '1px solid #cbd5e1', borderRadius: 8 }}>
                <rect x="8" y="8" width="28" height="28" fill="none" stroke="#0f172a" strokeWidth="5" /><rect x="16" y="16" width="12" height="12" fill="#0f172a" />
                <rect x="84" y="8" width="28" height="28" fill="none" stroke="#0f172a" strokeWidth="5" /><rect x="92" y="16" width="12" height="12" fill="#0f172a" />
                <rect x="8" y="84" width="28" height="28" fill="none" stroke="#0f172a" strokeWidth="5" /><rect x="16" y="92" width="12" height="12" fill="#0f172a" />
                <rect x="48" y="48" width="18" height="18" fill="#0c831f" /><rect x="74" y="74" width="20" height="20" fill="#0f172a" />
              </svg>
              <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>nearcart@upi</div>
            </div>
            <div style={{ display: 'grid', gap: 8 }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 600 }}>Choose UPI App (Simulated):</div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {['PhonePe', 'Paytm', 'GPay'].map((app) => (
                  <button key={app} type="button" className={`btn ${upiApp === app ? 'btn-primary' : ''}`} onClick={() => setUpiApp(app)}>{app}</button>
                ))}
              </div>
              <div className="alert alert-info" style={{ fontSize: '0.8rem' }}>Selected {upiApp} &middot; INR {(cart.subtotal + 20).toFixed(2)}</div>
            </div>
          </div>
        )}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8 }}>
          <strong>Grand Total: INR {(cart.subtotal + 20).toFixed(2)}</strong>
          <button className="btn btn-primary" disabled={!storeMatch?.eligible || cart.items.length === 0} onClick={placeOrder}>
            {paymentMethod === 'online_simulated' ? `Confirm & Pay via ${upiApp}` : 'Confirm & Place Order'}
          </button>
        </div>
      </section>
    </main>
  );
}
