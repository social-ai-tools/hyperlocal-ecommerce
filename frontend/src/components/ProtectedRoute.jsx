import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ roles, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) {
    return (
      <div className="container" style={{ padding: '40px 16px' }}>
        <div className="alert alert-error">
          <strong>403 Forbidden:</strong> Your account role ({user.role}) does not have permission to open this workspace.
        </div>
      </div>
    );
  }
  return children;
}
