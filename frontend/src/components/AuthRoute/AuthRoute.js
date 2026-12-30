import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { withReturnUrl } from '../../utils/returnUrl';

export default function AuthRoute({ children }) {
  const { pathname } = useLocation();
  const { user } = useAuth();

  return user ? (
    children
  ) : (
    <Navigate to={withReturnUrl('/login', pathname)} replace />
  );
}
