import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function StoresPage() {
  const { location } = useAuth();
  const [stores, setStores] = useState([]);

  useEffect(() => {
    api.getNearbyStores(location.lat, location.lng).then((r) => setStores(r.stores || []));
  }, [location.lat, location.lng]);

  return (
    <main className="container" style={{ padding: '24px 16px' }}>
      <h1 style={{ marginTop: 0 }}>Registered Stores &amp; Haversine Distance (15 km Window)</h1>
      <p style={{ color: 'var(--muted)' }}>
        Showing stores measured from <strong>{location.label}</strong> ({location.lat}, {location.lng}). Stores farther than 15 km or closed are excluded from checkout routing.
      </p>
      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>Store</th>
              <th>Address &amp; PIN</th>
              <th>Coordinates</th>
              <th>Haversine Distance</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {stores.map((s) => (
              <tr key={s.id} style={{ opacity: s.within_radius && s.is_open ? 1 : 0.6 }}>
                <td><strong>{s.name}</strong><div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{s.phone}</div></td>
                <td>{s.address}, {s.city} - {s.pincode}</td>
                <td><code>{s.latitude}, {s.longitude}</code></td>
                <td>
                  <strong>{s.distance_km} km</strong>{' '}
                  {!s.within_radius && <span className="badge badge-danger">Exceeds 15 km</span>}
                </td>
                <td>
                  <span className={`badge ${s.is_open ? 'badge-success' : 'badge-danger'}`}>
                    {s.is_open ? 'Open' : 'Closed'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
