import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function CartPage() {
  const { cart, refreshCart } = useAuth();

  const updateQty = async (item, qty) => {
    await api.updateCart(item.id || item.product_id, qty);
    await refreshCart();
  };

  const removeItem = async (item) => {
    await api.removeCart(item.id || item.product_id);
    await refreshCart();
  };

  return (
    <main className="container" style={{ padding: '24px 16px', display: 'grid', gap: 16 }}>
      <h1 style={{ margin: 0 }}>Shopping Cart</h1>
      {cart.items.length === 0 ? (
        <div className="card">
          Your cart is empty. <Link to="/" style={{ color: 'var(--primary)', fontWeight: 600 }}>Browse nearby products</Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16, alignItems: 'start' }}>
          <div className="card table-wrap">
            <table>
              <thead>
                <tr><th>Product</th><th>Price</th><th>Qty</th><th>Subtotal</th><th></th></tr>
              </thead>
              <tbody>
                {cart.items.map((item) => (
                  <tr key={item.product_id}>
                    <td><strong>{item.product.name}</strong><div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{item.product.unit}</div></td>
                    <td>INR {item.product.price}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <button className="btn" onClick={() => updateQty(item, Math.max(1, item.quantity - 1))}>-</button>
                        <span>{item.quantity}</span>
                        <button className="btn" onClick={() => updateQty(item, item.quantity + 1)}>+</button>
                      </div>
                    </td>
                    <td><strong>INR {(item.quantity * item.product.price).toFixed(2)}</strong></td>
                    <td><button className="btn btn-danger" onClick={() => removeItem(item)}><Trash2 size={15} /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="card" style={{ display: 'grid', gap: 10 }}>
            <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Order Summary</h2>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Subtotal</span><span>INR {cart.subtotal}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Delivery Fee</span><span>INR 20</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border)', paddingTop: 8 }}>
              <strong>Total</strong><strong>INR {(cart.subtotal + 20).toFixed(2)}</strong>
            </div>
            <Link to="/checkout" className="btn btn-primary" style={{ marginTop: 6 }}>Proceed to Checkout</Link>
          </div>
        </div>
      )}
    </main>
  );
}
