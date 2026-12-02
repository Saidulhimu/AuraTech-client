import { Link, NavLink } from 'react-router-dom';
import {
  FiGrid,
  FiHeart,
  FiHome,
  FiLogOut,
  FiPackage,
  FiPlusCircle,
  FiShoppingBag,
  FiTag,
  FiUser,
  FiUsers,
} from 'react-icons/fi';
import { MdOutlineInventory2 } from 'react-icons/md';
import useUserData from '../../hooks/useUserData';
import useAuth from '../../hooks/useAuth';

const Sidebar = ({ onNavigate }) => {
  const { userData } = useUserData();
  const { logOut } = useAuth();

  const role = userData?.role;
  const isApprovedSeller = role === 'seller' && userData?.status === 'approved';
  const isAdmin = role === 'admin';

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-500/20'
        : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100'
    }`;

  return (
    <div className="bg-zinc-950 w-full h-full border-r border-zinc-800 flex flex-col justify-between">
      <div className="p-5 overflow-y-auto">
        <Link
          to="/"
          onClick={onNavigate}
          className="text-xl font-bold tracking-tight text-zinc-100 flex items-center gap-1 mb-6"
        >
          <span className="text-indigo-400">Aura</span>Tech
        </Link>

        <ul className="space-y-1">
          <li>
            <NavLink to="/dashboard/overview" onClick={onNavigate} className={linkClass}>
              <FiGrid className="w-4 h-4" />
              Overview
            </NavLink>
          </li>

          <li>
            <NavLink to="/dashboard/profile" onClick={onNavigate} className={linkClass}>
              <FiUser className="w-4 h-4" />
              Profile
            </NavLink>
          </li>

          {role === 'buyer' && (
            <>
              <li>
                <NavLink to="/dashboard/my-orders" onClick={onNavigate} className={linkClass}>
                  <FiPackage className="w-4 h-4" />
                  My Orders
                </NavLink>
              </li>
              <li>
                <NavLink to="/dashboard/wishlist" onClick={onNavigate} className={linkClass}>
                  <FiHeart className="w-4 h-4" />
                  Wishlist
                </NavLink>
              </li>
            </>
          )}

          {(isApprovedSeller || isAdmin) && (
            <>
              <li className="pt-4 pb-1 px-3 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                Seller Workspace
              </li>
              <li>
                <NavLink to="/dashboard/my-products" onClick={onNavigate} className={linkClass}>
                  <MdOutlineInventory2 className="w-4 h-4" />
                  My Products
                </NavLink>
              </li>
              <li>
                <NavLink to="/dashboard/add-products" onClick={onNavigate} className={linkClass}>
                  <FiPlusCircle className="w-4 h-4" />
                  Add Product
                </NavLink>
              </li>
              <li>
                <NavLink to="/dashboard/seller-orders" onClick={onNavigate} className={linkClass}>
                  <FiShoppingBag className="w-4 h-4" />
                  Seller Orders
                </NavLink>
              </li>
            </>
          )}

          {isAdmin && (
            <>
              <li className="pt-4 pb-1 px-3 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                Administration
              </li>
              <li>
                <NavLink to="/dashboard/admin/users" onClick={onNavigate} className={linkClass}>
                  <FiUsers className="w-4 h-4" />
                  Manage Users
                </NavLink>
              </li>
              <li>
                <NavLink to="/dashboard/admin/products" onClick={onNavigate} className={linkClass}>
                  <MdOutlineInventory2 className="w-4 h-4" />
                  All Products
                </NavLink>
              </li>
              <li>
                <NavLink to="/dashboard/admin/orders" onClick={onNavigate} className={linkClass}>
                  <FiPackage className="w-4 h-4" />
                  All Orders
                </NavLink>
              </li>
              <li>
                <NavLink to="/dashboard/admin/coupons" onClick={onNavigate} className={linkClass}>
                  <FiTag className="w-4 h-4" />
                  Coupons
                </NavLink>
              </li>
            </>
          )}

          <li className="pt-4 border-t border-zinc-800/80 mt-4">
            <Link
              to="/"
              onClick={onNavigate}
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100 transition-colors"
            >
              <FiHome className="w-4 h-4" />
              Back to Store
            </Link>
          </li>
        </ul>
      </div>

      <div className="p-5 border-t border-zinc-800/80">
        <button
          onClick={logOut}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium text-rose-400 hover:bg-rose-500/10 transition-colors"
        >
          <FiLogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
