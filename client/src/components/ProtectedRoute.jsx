import { Navigate } from 'react-router-dom';

export default function ProtectedRoute({ children, roles }) {
  const token = localStorage.getItem('quicksign_token');
  if (!token) return <Navigate to="/signin" replace />;

  if (roles && roles.length > 0) {
    try {
      const user = JSON.parse(localStorage.getItem('quicksign_user') || '{}');
      if (!roles.includes(user.role)) return <Navigate to="/signin" replace />;
    } catch {
      return <Navigate to="/signin" replace />;
    }
  }

  return children;
}
