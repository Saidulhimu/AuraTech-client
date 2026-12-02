import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import axiosSecure from '../../../api/axiosSecure';
import Loading from '../../Loading';

const ManageUsers = () => {
  const queryClient = useQueryClient();
  const [roleFilter, setRoleFilter] = useState('all');

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['adminUsers', roleFilter],
    queryFn: async () => {
      const res = await axiosSecure.get(`/api/users?role=${roleFilter}`);
      return res.data;
    },
  });

  const handleUpdateUser = async (id, updates) => {
    try {
      await axiosSecure.patch(`/api/users/${id}/status`, updates);
      toast.success('User updated');
      queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Update failed');
    }
  };

  if (isLoading) return <Loading />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100">Manage Users</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Approve pending sellers and manage account roles.
          </p>
        </div>

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-200"
        >
          <option value="all">All Roles</option>
          <option value="buyer">Buyers</option>
          <option value="seller">Sellers</option>
          <option value="admin">Admins</option>
        </select>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="bg-zinc-950 border-b border-zinc-800 text-zinc-400">
            <tr>
              <th className="py-3 px-4">User</th>
              <th className="py-3 px-4">Role</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {users.map((u) => (
              <tr key={u._id} className="hover:bg-zinc-800/30">
                <td className="py-3 px-4">
                  <p className="font-medium text-zinc-100">{u.name}</p>
                  <p className="text-xs text-zinc-400">{u.email}</p>
                </td>
                <td className="py-3 px-4">
                  <select
                    value={u.role}
                    onChange={(e) =>
                      handleUpdateUser(u._id, { role: e.target.value })
                    }
                    className="bg-zinc-950 border border-zinc-800 rounded px-2 py-1 text-xs capitalize text-zinc-200"
                  >
                    <option value="buyer">buyer</option>
                    <option value="seller">seller</option>
                    <option value="admin">admin</option>
                  </select>
                </td>
                <td className="py-3 px-4">
                  <span
                    className={`px-2 py-0.5 rounded text-xs capitalize border ${
                      u.status === 'approved'
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        : u.status === 'pending'
                          ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                          : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                    }`}
                  >
                    {u.status}
                  </span>
                </td>
                <td className="py-3 px-4 text-right space-x-2">
                  {u.status !== 'approved' && (
                    <button
                      onClick={() => handleUpdateUser(u._id, { status: 'approved' })}
                      className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white text-xs rounded"
                    >
                      Approve
                    </button>
                  )}
                  {u.status !== 'suspended' && (
                    <button
                      onClick={() => handleUpdateUser(u._id, { status: 'suspended' })}
                      className="px-2.5 py-1 bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white text-xs rounded"
                    >
                      Suspend
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ManageUsers;
