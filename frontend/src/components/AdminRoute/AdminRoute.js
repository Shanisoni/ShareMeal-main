import { useAuth } from '../../hooks/useAuth';
import AuthRoute from '../AuthRoute/AuthRoute';
import NotFound from '../NotFound/NotFound';

function AdminOnly({ children }) {
  const { user } = useAuth();
  return user.isAdmin ? (
    children
  ) : (
    <NotFound message="This page is only for admins" />
  );
}

export default function AdminRoute({ children }) {
  return (
    <AuthRoute>
      <AdminOnly>{children}</AdminOnly>
    </AuthRoute>
  );
}
