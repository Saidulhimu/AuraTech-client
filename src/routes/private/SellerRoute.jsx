import RoleRoute from './RoleRoute';

const SellerRoute = ({ children }) => (
  <RoleRoute allowedRoles={['seller', 'admin']} requireApproved>
    {children}
  </RoleRoute>
);

export default SellerRoute;
