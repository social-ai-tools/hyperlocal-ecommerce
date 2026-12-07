import { useEffect, useState } from 'react';
import { ShieldAlert, Cloud, CheckCircle2 } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function ManageConsole() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [tab, setTab] = useState('dashboard');
  const [dash, setDash] = useState(null);
  const [stores, setStores] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [onlyLowStock, setOnlyLowStock] = useState(false);
  const [msg, setMsg] = useState('');

  const [newProd, setNewProd] = useState({ category_id: 1, name: '', unit: '1 kg', price: '', description: '' });
  const [newStore, setNewStore] = useState({ name: '', phone: '', address: '', city: 'Jaipur', pincode: '302001', latitude: 26.91, longitude: 75.79 });

  const loadAll = async () => {
    const [d, s, inv, ord, cats] = await Promise.all([
      api.getDashboard(),
      api.getManagedStores(),
      api.getInventory(),
      api.getManagedOrders(),
      api.getCategories(),
    ]);
    setDash(d);
    setStores(s.stores || []);
    setInventory(inv.inventory || []);
    setOrders(ord.orders || []);
    setCategories(cats.categories || []);
    if (isAdmin) {
      const [cust, lg] = await Promise.all([api.getCustomers(), api.getAuditLogs()]);
      setCustomers(cust.customers || []);
      setLogs(lg.audit_logs || []);
    }
  };

  useEffect(() => { loadAll(); }, [user?.role]);

  const toggleOpen = async (id) => {
    await api.toggleStoreOpen(id);
    setMsg('Store open/closed status updated.');
    loadAll();
  };

  const updateStock = async (row, nextStock) => {
    await api.updateStock(row.id, nextStock, row.low_stock_threshold);
    setMsg(`Updated ${row.product?.name} stock to ${nextStock}.`);
    loadAll();
  };

  const advanceOrder = async (order, status) => {
    const riderName = window.prompt('Delivery person name (optional):', order.delivery?.delivery_person_name || 'Vikram Singh') || '';
    const riderPhone = window.prompt('Delivery person phone (optional):', order.delivery?.delivery_person_phone || '9829099112') || '';
    await api.updateOrderStatus(order.id, { status, delivery_person_name: riderName, delivery_person_phone: riderPhone });
    setMsg(`Order ${order.order_number} marked ${status}.`);
    loadAll();
  };

  const createProduct = async (e) => {
    e.preventDefault();
    await api.addProduct(newProd);
    setNewProd({ category_id: 1, name: '', unit: '1 kg', price: '', description: '' });
    setMsg('Product added across store inventory.');
    loadAll();
  };

  const createStore = async (e) => {
    e.preventDefault();
    await api.addStore(newStore);
    setNewStore({ name: '', phone: '', address: '', city: 'Jaipur', pincode: '302001', latitude: 26.91, longitude: 75.79 });
    setMsg('Store added.');
    loadAll();
  };

  const filteredInv = onlyLowStock ? inventory.filter((r) => r.stock <= r.low_stock_threshold) : inventory;

  return (
    <main className="container" style={{ padding: '24px 16px 48px', display: 'grid', gap: 18 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
        <div>
          <h1 style={{ margin: 0 }}>{isAdmin ? 'Admin Console' : 'Store Owner Workspace'}</h1>
          <div style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>Signed in as {user?.email} ({user?.role})</div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {['dashboard', 'stores', 'inventory', 'orders', ...(isAdmin ? ['catalog', 'customers', 'audit'] : [])].map((t) => (
            <button key={t} className={`btn ${tab === t ? 'btn-primary' : ''}`} onClick={() => setTab(t)}>
              {t.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {msg && <div className="alert alert-success">{msg}</div>}

      {tab === 'dashboard' && dash && (
        <section style={{ display: 'grid', gap: 16 }}>
          <div className="grid-kpis">
            <div className="card"><div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>Customers</div><strong style={{ fontSize: '1.4rem' }}>{dash.kpis.total_customers}</strong></div>
            <div className="card"><div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>Open / Total Stores</div><strong style={{ fontSize: '1.4rem' }}>{dash.kpis.open_stores} / {dash.kpis.total_stores}</strong></div>
            <div className="card"><div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>Orders</div><strong style={{ fontSize: '1.4rem' }}>{dash.kpis.total_orders}</strong></div>
            <div className="card"><div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>Revenue</div><strong style={{ fontSize: '1.4rem' }}>INR {dash.kpis.total_revenue}</strong></div>
            <div className="card"><div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>Low-Stock Alerts</div><strong style={{ fontSize: '1.4rem', color: 'var(--warning)' }}>{dash.kpis.low_stock_alerts}</strong></div>
          </div>

          <div className="card">
            <h2 style={{ marginTop: 0, fontSize: '1.05rem' }}>Cloud Backup &amp; Monitoring Checklist (AWS EC2 / S3 / CloudWatch)</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10, fontSize: '0.86rem' }}>
              <div className="alert alert-success" style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Cloud size={16} /> HTTPS SSL (Let&apos;s Encrypt + Nginx)</div>
              <div className="alert alert-success" style={{ display: 'flex', alignItems: 'center', gap: 8 }}><CheckCircle2 size={16} /> Daily mysqldump to AWS S3</div>
              <div className="alert alert-info" style={{ display: 'flex', alignItems: 'center', gap: 8 }}><ShieldAlert size={16} /> CloudWatch HTTP &amp; Auth Logs Active</div>
            </div>
          </div>
        </section>
      )}

      {tab === 'stores' && (
        <section style={{ display: 'grid', gap: 14 }}>
          <div className="card table-wrap">
            <table>
              <thead><tr><th>Store</th><th>Address &amp; Coords</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                {stores.map((s) => (
                  <tr key={s.id}>
                    <td><strong>{s.name}</strong><div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{s.phone}</div></td>
                    <td>{s.address}, {s.city} ({s.pincode}) &middot; <code>{s.latitude}, {s.longitude}</code></td>
                    <td><span className={`badge ${s.is_open ? 'badge-success' : 'badge-danger'}`}>{s.is_open ? 'Open' : 'Closed'}</span></td>
                    <td><button className="btn" onClick={() => toggleOpen(s.id)}>{s.is_open ? 'Close Store' : 'Open Store'}</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {isAdmin && (
            <form onSubmit={createStore} className="card" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 8 }}>
              <input className="input" placeholder="Store Name" required value={newStore.name} onChange={(e) => setNewStore({ ...newStore, name: e.target.value })} />
              <input className="input" placeholder="Phone" required value={newStore.phone} onChange={(e) => setNewStore({ ...newStore, phone: e.target.value })} />
              <input className="input" placeholder="Address" required value={newStore.address} onChange={(e) => setNewStore({ ...newStore, address: e.target.value })} />
              <input className="input" placeholder="PIN Code" required value={newStore.pincode} onChange={(e) => setNewStore({ ...newStore, pincode: e.target.value })} />
              <input className="input" type="number" step="any" placeholder="Lat" required value={newStore.latitude} onChange={(e) => setNewStore({ ...newStore, latitude: e.target.value })} />
              <input className="input" type="number" step="any" placeholder="Lng" required value={newStore.longitude} onChange={(e) => setNewStore({ ...newStore, longitude: e.target.value })} />
              <button className="btn btn-primary" type="submit">+ Add Store</button>
            </form>
          )}
        </section>
      )}

      {tab === 'inventory' && (
        <section className="card" style={{ display: 'grid', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ margin: 0, fontSize: '1.05rem' }}>Per-Store Stock &amp; Low-Stock Alerts</h2>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem' }}>
              <input type="checkbox" checked={onlyLowStock} onChange={(e) => setOnlyLowStock(e.target.checked)} /> Low Stock Only (&le; threshold)
            </label>
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Store</th><th>Product</th><th>Stock</th><th>Alert</th><th>Quick Edit</th></tr></thead>
              <tbody>
                {filteredInv.map((row) => (
                  <tr key={row.id}>
                    <td>{row.store?.name}</td>
                    <td><strong>{row.product?.name}</strong></td>
                    <td><strong>{row.stock}</strong></td>
                    <td>
                      {row.stock === 0 ? <span className="badge badge-danger">Out of Stock</span> :
                        row.stock <= row.low_stock_threshold ? <span className="badge badge-warning">Low Stock</span> :
                          <span className="badge badge-success">Healthy</span>}
                    </td>
                    <td style={{ display: 'flex', gap: 6 }}>
                      <button className="btn" onClick={() => updateStock(row, row.stock + 5)}>+5</button>
                      <button className="btn" onClick={() => updateStock(row, Math.max(0, row.stock - 1))}>-1</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'orders' && (
        <section className="card table-wrap">
          <table>
            <thead><tr><th>Order</th><th>Customer</th><th>Store</th><th>Total</th><th>Status &amp; Rider</th><th>Update</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td><strong>{o.order_number}</strong></td>
                  <td>{o.user?.name}</td>
                  <td>{o.store?.name} ({o.distance_km} km)</td>
                  <td>INR {o.total_amount} ({o.payment?.status})</td>
                  <td>
                    <span className="badge badge-info">{o.status}</span>
                    {o.delivery?.delivery_person_name && <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>Rider: {o.delivery.delivery_person_name}</div>}
                  </td>
                  <td style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {['confirmed', 'packing', 'out_for_delivery', 'delivered'].map((st) => (
                      <button key={st} className="btn" onClick={() => advanceOrder(o, st)}>{st.replaceAll('_', ' ')}</button>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {tab === 'catalog' && isAdmin && (
        <form onSubmit={createProduct} className="card" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 8 }}>
          <select className="select" value={newProd.category_id} onChange={(e) => setNewProd({ ...newProd, category_id: e.target.value })}>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <input className="input" placeholder="Product Name" required value={newProd.name} onChange={(e) => setNewProd({ ...newProd, name: e.target.value })} />
          <input className="input" placeholder="Unit (e.g. 1 kg)" required value={newProd.unit} onChange={(e) => setNewProd({ ...newProd, unit: e.target.value })} />
          <input className="input" type="number" placeholder="Price INR" required value={newProd.price} onChange={(e) => setNewProd({ ...newProd, price: e.target.value })} />
          <input className="input" placeholder="Description" value={newProd.description} onChange={(e) => setNewProd({ ...newProd, description: e.target.value })} />
          <button className="btn btn-primary" type="submit">+ Add Product</button>
        </form>
      )}

      {tab === 'customers' && isAdmin && (
        <section className="card table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Orders</th><th>Lockout Status</th></tr></thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id}>
                  <td><strong>{c.name}</strong></td>
                  <td>{c.email}</td>
                  <td>{c.phone}</td>
                  <td>{c.orders_count}</td>
                  <td><span className={`badge ${c.locked_until && new Date(c.locked_until) > new Date() ? 'badge-danger' : 'badge-success'}`}>
                    {c.locked_until && new Date(c.locked_until) > new Date() ? 'Locked' : 'Active'}
                  </span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {tab === 'audit' && isAdmin && (
        <section className="card table-wrap">
          <h2 style={{ marginTop: 0, fontSize: '1.05rem' }}>Security &amp; Activity Audit Logs (Module 17)</h2>
          <table>
            <thead><tr><th>Time</th><th>Actor</th><th>Action</th><th>Details</th><th>IP</th></tr></thead>
            <tbody>
              {logs.map((l) => (
                <tr key={l.id}>
                  <td style={{ fontSize: '0.78rem' }}>{new Date(l.created_at).toLocaleString()}</td>
                  <td>{l.user_email || l.user?.email || 'guest'}</td>
                  <td><span className="badge badge-info">{l.action}</span></td>
                  <td>{l.details}</td>
                  <td><code>{l.ip_address}</code></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </main>
  );
}
