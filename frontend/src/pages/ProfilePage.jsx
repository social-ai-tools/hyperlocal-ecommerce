import { useState } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [msg, setMsg] = useState('');
  const [addr, setAddr] = useState({ label: 'Home', street: '', city: 'Jaipur', pincode: '302001', latitude: 26.9124, longitude: 75.7873 });

  const saveProfile = async (e) => {
    e.preventDefault();
    await api.updateProfile({ name, phone });
    await refreshUser();
    setMsg('Profile updated.');
  };

  const addAddress = async (e) => {
    e.preventDefault();
    await api.addAddress(addr);
    await refreshUser();
    setAddr({ label: 'Home', street: '', city: 'Jaipur', pincode: '302001', latitude: 26.9124, longitude: 75.7873 });
    setMsg('Address saved.');
  };

  const removeAddress = async (id) => {
    await api.deleteAddress(id);
    await refreshUser();
  };

  return (
    <main className="container" style={{ maxWidth: 820, padding: '24px 16px', display: 'grid', gap: 16 }}>
      <h1 style={{ margin: 0 }}>Account Profile &amp; Saved Addresses</h1>
      {msg && <div className="alert alert-success">{msg}</div>}

      <form onSubmit={saveProfile} className="card" style={{ display: 'grid', gap: 10 }}>
        <h2 style={{ margin: 0, fontSize: '1.05rem' }}>User Information ({user?.role})</h2>
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Full Name" />
        <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} required placeholder="Phone" />
        <button className="btn btn-primary" type="submit" style={{ width: 'fit-content' }}>Save Profile</button>
      </form>

      <section className="card" style={{ display: 'grid', gap: 12 }}>
        <h2 style={{ margin: 0, fontSize: '1.05rem' }}>Saved Delivery Addresses</h2>
        {(user?.addresses || []).map((a) => (
          <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 10, border: '1px solid var(--border)', borderRadius: 8 }}>
            <div>
              <strong>{a.label}</strong> &middot; {a.street}, {a.city} ({a.pincode})
              <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{a.latitude}, {a.longitude}</div>
            </div>
            <button className="btn btn-danger" onClick={() => removeAddress(a.id)}>Delete</button>
          </div>
        ))}

        <form onSubmit={addAddress} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 8 }}>
          <input className="input" placeholder="Label" required value={addr.label} onChange={(e) => setAddr({ ...addr, label: e.target.value })} />
          <input className="input" placeholder="Street" required value={addr.street} onChange={(e) => setAddr({ ...addr, street: e.target.value })} />
          <input className="input" placeholder="PIN" required value={addr.pincode} onChange={(e) => setAddr({ ...addr, pincode: e.target.value })} />
          <input className="input" type="number" step="any" placeholder="Lat" required value={addr.latitude} onChange={(e) => setAddr({ ...addr, latitude: e.target.value })} />
          <input className="input" type="number" step="any" placeholder="Lng" required value={addr.longitude} onChange={(e) => setAddr({ ...addr, longitude: e.target.value })} />
          <button className="btn btn-primary" type="submit">Add Address</button>
        </form>
      </section>
    </main>
  );
}
