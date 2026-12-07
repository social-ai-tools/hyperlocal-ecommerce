import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import StoresPage from './pages/StoresPage';
import ProductDetailPage from './pages/ProductDetailPage';
import { LoginPage, RegisterPage, ForgotPasswordPage } from './pages/AuthPages';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrdersPage from './pages/OrdersPage';
import OrderDetailPage from './pages/OrderDetailPage';
import ProfilePage from './pages/ProfilePage';
import ManageConsole from './pages/ManageConsole';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/stores" element={<StoresPage />} />
          <Route path="/products/:id" element={<ProductDetailPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          <Route path="/cart" element={<ProtectedRoute roles={['customer']}><CartPage /></ProtectedRoute>} />
          <Route path="/checkout" element={<ProtectedRoute roles={['customer']}><CheckoutPage /></ProtectedRoute>} />
          <Route path="/orders" element={<ProtectedRoute roles={['customer']}><OrdersPage /></ProtectedRoute>} />
          <Route path="/orders/:id" element={<ProtectedRoute roles={['customer', 'store_owner', 'admin']}><OrderDetailPage /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

          <Route path="/owner/*" element={<ProtectedRoute roles={['store_owner', 'admin']}><ManageConsole /></ProtectedRoute>} />
          <Route path="/admin/*" element={<ProtectedRoute roles={['admin']}><ManageConsole /></ProtectedRoute>} />
        </Routes>
        <footer style={{ background: '#0f172a', color: '#cbd5e1', padding: '28px 16px', marginTop: 28 }}>
          <div className="container" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12, fontSize: '0.85rem' }}>
            <strong>NearCart — Hyperlocal E-Commerce Platform · Developed by Kartik Sharma</strong>
            <span>React + Laravel REST API + MySQL · Haversine 15 km Routing · OWASP Security &amp; AWS Cloud</span>
          </div>
        </footer>
      </BrowserRouter>
    </AuthProvider>
  );
}
