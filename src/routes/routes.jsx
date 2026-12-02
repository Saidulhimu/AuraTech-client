import { createBrowserRouter, Navigate } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import DashboardLayout from '../layouts/DashboardLayout';
import Home from '../pages/Home';
import Products from '../pages/Products';
import ProductDetails from '../pages/ProductDetails';
import Contact from '../pages/Contact';
import About from '../pages/About';
import Login from '../pages/Login';
import Register from '../pages/Register';
import Cart from '../pages/Cart';
import Checkout from '../pages/Checkout';
import NotFound from '../pages/NotFound';
import Overview from '../pages/dashboard/Overview';
import Profile from '../pages/dashboard/Profile';
import MyOrders from '../pages/dashboard/buyer/MyOrders';
import Wishlist from '../pages/dashboard/buyer/Wishlist';
import Myproducts from '../pages/dashboard/seller/Myproducts';
import Addproducts from '../pages/dashboard/seller/Addproducts';
import SellerOrders from '../pages/dashboard/seller/SellerOrders';
import ManageUsers from '../pages/dashboard/admin/ManageUsers';
import ManageProducts from '../pages/dashboard/admin/ManageProducts';
import AllOrders from '../pages/dashboard/admin/AllOrders';
import ManageCoupons from '../pages/dashboard/admin/ManageCoupons';
import PrivateRoute from './private/PrivateRoute';
import GuestRoute from './private/GuestRoute';
import SellerRoute from './private/SellerRoute';
import RoleRoute from './private/RoleRoute';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/products', element: <Products /> },
      { path: '/products/:id', element: <ProductDetails /> },
      { path: '/contact', element: <Contact /> },
      { path: '/about', element: <About /> },
      { path: '/cart', element: <Cart /> },
      {
        path: '/checkout',
        element: (
          <PrivateRoute>
            <Checkout />
          </PrivateRoute>
        ),
      },
      {
        path: '/login',
        element: (
          <GuestRoute>
            <Login />
          </GuestRoute>
        ),
      },
      {
        path: '/register',
        element: (
          <GuestRoute>
            <Register />
          </GuestRoute>
        ),
      },
      { path: '*', element: <NotFound /> },
    ],
  },
  {
    path: '/dashboard',
    element: (
      <PrivateRoute>
        <DashboardLayout />
      </PrivateRoute>
    ),
    children: [
      { index: true, element: <Navigate to="/dashboard/overview" replace /> },
      { path: '/dashboard/overview', element: <Overview /> },
      { path: '/dashboard/profile', element: <Profile /> },

      // Buyer routes
      {
        path: '/dashboard/my-orders',
        element: (
          <RoleRoute allowedRoles={['buyer', 'seller', 'admin']}>
            <MyOrders />
          </RoleRoute>
        ),
      },
      {
        path: '/dashboard/wishlist',
        element: (
          <RoleRoute allowedRoles={['buyer', 'seller', 'admin']}>
            <Wishlist />
          </RoleRoute>
        ),
      },

      // Seller routes
      {
        path: '/dashboard/my-products',
        element: (
          <SellerRoute>
            <Myproducts />
          </SellerRoute>
        ),
      },
      {
        path: '/dashboard/add-products',
        element: (
          <SellerRoute>
            <Addproducts />
          </SellerRoute>
        ),
      },
      {
        path: '/dashboard/seller-orders',
        element: (
          <SellerRoute>
            <SellerOrders />
          </SellerRoute>
        ),
      },

      // Admin routes
      {
        path: '/dashboard/admin/users',
        element: (
          <RoleRoute allowedRoles={['admin']}>
            <ManageUsers />
          </RoleRoute>
        ),
      },
      {
        path: '/dashboard/admin/products',
        element: (
          <RoleRoute allowedRoles={['admin']}>
            <ManageProducts />
          </RoleRoute>
        ),
      },
      {
        path: '/dashboard/admin/orders',
        element: (
          <RoleRoute allowedRoles={['admin']}>
            <AllOrders />
          </RoleRoute>
        ),
      },
      {
        path: '/dashboard/admin/coupons',
        element: (
          <RoleRoute allowedRoles={['admin']}>
            <ManageCoupons />
          </RoleRoute>
        ),
      },
    ],
  },
]);
