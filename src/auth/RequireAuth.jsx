import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';

// Wraps the admin routes in App.jsx. A signed out visitor is sent to the sign in
// page, which brings them back to the page they asked for after signing in.
function RequireAuth() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/signin"
        replace
        state={{
          from: location.pathname + location.search,
          notice: 'Please sign in to open the admin area.'
        }}
      />
    );
  }

  return <Outlet />;
}

export default RequireAuth;
