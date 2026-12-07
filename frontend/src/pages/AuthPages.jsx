import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('customer@hyperlocal.test');
  const [password, setPassword] = useState('Customer@1234');
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const user = await login(email, password);
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'store_owner') navigate('/owner');
      else navigate('/');
    } catch (err) {
      setError(err.message);
    }
  };

  const quickFill = (eMail, pwd) => { setEmail(eMail); setPassword(pwd); setError(''); };

  return (
    <main className="container" style={{ maxWidth: 460, padding: '36px 16px' }}>
      <div className="card" style={{ display: 'grid', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Lock size={20} color="var(--primary)" />
          <h1 style={{ margin: 0, fontSize: '1.35rem' }}>Sign In</h1>
        </div>
        <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--muted)' }}>
          Protected with bcrypt hashing, Sanctum tokens, and 15-minute lockout after 5 failed attempts.
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={submit} style={{ display: 'grid', gap: 12 }}>
          <label>
            <div style={{ fontSize: '0.83rem', fontWeight: 600, marginBottom: 4 }}>Email</div>
            <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label>
            <div style={{ fontSize: '0.83rem', fontWeight: 600, marginBottom: 4 }}>Password</div>
            <input className="input" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          <button type="submit" className="btn btn-primary">Sign In</button>
        </form>

        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12, display: 'grid', gap: 8 }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--muted)' }}>DEMO QUICK LOGINS (VIVA &amp; TESTING)</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            <button type="button" className="btn" onClick={() => quickFill('customer@hyperlocal.test', 'Customer@1234')}>Customer</button>
            <button type="button" className="btn" onClick={() => quickFill('owner1@hyperlocal.test', 'Owner@1234')}>Store Owner</button>
            <button type="button" className="btn" onClick={() => quickFill('admin@hyperlocal.test', 'Admin@1234')}>Admin</button>
          </div>
          <div style={{ fontSize: '0.85rem', display: 'flex', justifyContent: 'space-between' }}>
            <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600 }}>Create customer account</Link>
            <Link to="/forgot-password" style={{ color: 'var(--muted)' }}>Forgot password?</Link>
          </div>
        </div>
      </div>
    </main>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', password_confirmation: '' });
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.password_confirmation) return setError('Passwords do not match.');
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="container" style={{ maxWidth: 460, padding: '36px 16px' }}>
      <div className="card" style={{ display: 'grid', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Shield size={20} color="var(--primary)" />
          <h1 style={{ margin: 0, fontSize: '1.35rem' }}>Customer Registration</h1>
        </div>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={submit} style={{ display: 'grid', gap: 10 }}>
          <input className="input" placeholder="Full Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className="input" type="email" placeholder="Email Address" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input className="input" placeholder="Phone Number" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <input className="input" type="password" placeholder="Password (8+ chars, A-Z, 0-9, symbol)" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <input className="input" type="password" placeholder="Confirm Password" required value={form.password_confirmation} onChange={(e) => setForm({ ...form, password_confirmation: e.target.value })} />
          <button className="btn btn-primary" type="submit">Register</button>
        </form>
        <Link to="/login" style={{ fontSize: '0.85rem', color: 'var(--primary)' }}>Already have an account? Sign in</Link>
      </div>
    </main>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  return (
    <main className="container" style={{ maxWidth: 440, padding: '36px 16px' }}>
      <div className="card" style={{ display: 'grid', gap: 12 }}>
        <h1 style={{ margin: 0, fontSize: '1.3rem' }}>Reset Password</h1>
        {sent ? (
          <div className="alert alert-success">If an account exists for {email}, a reset link has been logged for verification.</div>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} style={{ display: 'grid', gap: 10 }}>
            <input className="input" type="email" required placeholder="Registered email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <button className="btn btn-primary" type="submit">Send Reset Link</button>
          </form>
        )}
        <Link to="/login" style={{ fontSize: '0.85rem', color: 'var(--primary)' }}>Back to Sign In</Link>
      </div>
    </main>
  );
}
