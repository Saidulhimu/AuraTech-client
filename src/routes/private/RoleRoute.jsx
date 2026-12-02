import { Navigate, useLocation } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import useUserData from '../../hooks/useUserData';
import Loading from '../../pages/Loading';

const RoleRoute = ({ allowedRoles, requireApproved = false, children }) => {
  const { user, loading } = useAuth();
  const { userData, isUserLoading } = useUserData();
  const location = useLocation();

  if (loading || isUserLoading) {
    return <Loading />;
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!userData || !allowedRoles.includes(userData.role)) {
    return <Navigate to="/dashboard/overview" replace />;
  }

  if (requireApproved && userData.role === 'seller' && userData.status !== 'approved') {
    return <Navigate to="/dashboard/overview" replace />;
  }

  return children;
};

export default RoleRoute;
