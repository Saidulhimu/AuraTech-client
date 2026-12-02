import { Link } from 'react-router-dom';
import { FiGrid, FiHeart, FiLogOut, FiPackage, FiUser } from 'react-icons/fi';
import useAuth from '../../hooks/useAuth';
import useUserData from '../../hooks/useUserData';

const UserDropdown = () => {
  const { user, logOut } = useAuth();
  const { userData } = useUserData();

  const userInitial = user?.displayName
    ? user.displayName.slice(0, 2).toUpperCase()
    : 'AT';

  return (
    <div className="dropdown dropdown-end z-50">
      <div
        tabIndex={0}
        role="button"
        className="w-9 h-9 rounded-full ring-1 ring-zinc-700 hover:ring-indigo-500 overflow-hidden flex items-center justify-center bg-indigo-600 transition-all cursor-pointer"
      >
        {user?.photoURL ? (
          <img
            src={user.photoURL}
            alt={user?.displayName || 'User'}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="text-white font-semibold text-xs">{userInitial}</span>
        )}
      </div>

      <ul
        tabIndex={0}
        className="menu menu-sm dropdown-content mt-3 z-50 p-2 shadow-xl bg-zinc-900 rounded-xl w-60 border border-zinc-800 gap-1"
      >
        <li className="px-3 py-2 border-b border-zinc-800 mb-1 pointer-events-none">
          <p className="font-semibold text-zinc-100 truncate text-xs">
            {user?.displayName || userData?.name || 'AuraTech User'}
          </p>
          <p className="text-[11px] text-zinc-400 truncate">{user?.email}</p>
          {userData?.role && (
            <span className="mt-1 inline-block text-[10px] uppercase tracking-wider font-semibold text-indigo-400">
              {userData.role}
            </span>
          )}
        </li>

        <li>
          <Link
            to="/dashboard/overview"
            className="flex items-center gap-2.5 py-2 text-zinc-200 hover:bg-zinc-800 rounded-lg text-xs"
          >
            <FiGrid className="w-4 h-4 text-zinc-400" />
            Dashboard
          </Link>
        </li>

        {userData?.role === 'buyer' && (
          <>
            <li>
              <Link
                to="/dashboard/my-orders"
                className="flex items-center gap-2.5 py-2 text-zinc-200 hover:bg-zinc-800 rounded-lg text-xs"
              >
                <FiPackage className="w-4 h-4 text-zinc-400" />
                My Orders
              </Link>
            </li>
            <li>
              <Link
                to="/dashboard/wishlist"
                className="flex items-center gap-2.5 py-2 text-zinc-200 hover:bg-zinc-800 rounded-lg text-xs"
              >
                <FiHeart className="w-4 h-4 text-zinc-400" />
                Wishlist
              </Link>
            </li>
          </>
        )}

        <li>
          <Link
            to="/dashboard/profile"
            className="flex items-center gap-2.5 py-2 text-zinc-200 hover:bg-zinc-800 rounded-lg text-xs"
          >
            <FiUser className="w-4 h-4 text-zinc-400" />
            Profile Settings
          </Link>
        </li>

        <div className="my-1 border-t border-zinc-800" />

        <li>
          <button
            onClick={logOut}
            className="flex items-center gap-2.5 py-2 text-rose-400 hover:bg-rose-500/10 rounded-lg text-xs font-medium"
          >
            <FiLogOut className="w-4 h-4" />
            Sign Out
          </button>
        </li>
      </ul>
    </div>
  );
};

export default UserDropdown;
