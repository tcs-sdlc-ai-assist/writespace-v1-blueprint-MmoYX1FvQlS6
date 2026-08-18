import PropTypes from 'prop-types';
import { Navigate, useLocation } from 'react-router-dom';
import { getSession } from '../utils/auth';
import { ROLES } from '../utils/constants';

export function ProtectedRoute({ adminOnly = false, children }) {
  const location = useLocation();
  const session = getSession();

  if (!session) {
    return (
      <Navigate
        replace
        state={{ from: location }}
        to="/login"
      />
    );
  }

  if (adminOnly && session.role !== ROLES.ADMIN) {
    return <Navigate replace to="/blogs" />;
  }

  return children;
}

ProtectedRoute.propTypes = {
  adminOnly: PropTypes.bool,
  children: PropTypes.node.isRequired,
};