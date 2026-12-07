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
            <strong>Online Payment (Academic Simulation Mode)</strong>
            <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>Simulates instant UPI/Card authorization with receipt reference; no real money charged.</div>
          </div>
        </label>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8 }}>
          <strong>Grand Total: INR {(cart.subtotal + 20).toFixed(2)}</strong>
          <button className="btn btn-primary" disabled={!storeMatch?.eligible || cart.items.length === 0} onClick={placeOrder}>
            Confirm &amp; Place Order
          </button>
        </div>
      </section>
    </main>
  );
}
