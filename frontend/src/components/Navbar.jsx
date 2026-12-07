import { Link, useNavigate } from 'react-router-dom';
import { MapPin, ShoppingCart, ShieldCheck, LogOut, Store, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { isDemoMode } from '../services/api';

export default function Navbar() {
  const { user, logout, location, cart } = useAuth();
  const navigate = useNavigate();
  const cartCount = cart.items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <header style={{ background: '#ffffff', borderBottom: '1px solid var(--border)', position: 'sticky', top: 0, zIndex: 30 }}>
      <div className="container" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '12px 16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: '1.1rem', color: 'var(--primary)' }}>
            <Store size={22} />
            <span>NearCart</span>
          </Link>
          <span className="badge badge-info" title="Maximum Haversine Radius">
            <MapPin size={13} /> {location.label || `PIN ${location.pincode}`} (15 km)
          </span>
          {isDemoMode() && <span className="badge badge-muted">Demo Mode</span>}
        </div>

        <nav style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
          <Link to="/stores" className="btn">Nearby Stores</Link>
          {(!user || user.role === 'customer') && (
            <Link to="/cart" className="btn">
              <ShoppingCart size={16} /> Cart ({cartCount})
            </Link>
          )}
          {user?.role === 'customer' && <Link to="/orders" className="btn">My Orders</Link>}
          {user?.role === 'store_owner' && <Link to="/owner" className="btn btn-primary">Store Panel</Link>}
          {user?.role === 'admin' && (
            <Link to="/admin" className="btn btn-primary">
              <ShieldCheck size={16} /> Admin Console
            </Link>
          )}
          {user ? (
            <>
              <Link to="/profile" className="btn"><User size={16} /> {user.name.split(' ')[0]}</Link>
              <button className="btn" onClick={() => { logout(); navigate('/login'); }}>
                <LogOut size={16} /> Logout
              </button>
            </>
          ) : (
            <Link to="/login" className="btn btn-primary">Login</Link>
          )}
        </nav>
      </div>
    </header>
  );
}
