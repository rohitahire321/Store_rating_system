import { useEffect, useState } from 'react';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import SortableTable from '../components/SortableTable';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ totalUsers: 0, totalStores: 0, totalRatings: 0 });
  const [users, setUsers] = useState([]);
  const [stores, setStores] = useState([]);
  const [userFilters, setUserFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [storeFilters, setStoreFilters] = useState({ name: '', email: '', address: '' });
  const [selectedUser, setSelectedUser] = useState(null);

  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', address: '', role: 'USER' });
  const [newStore, setNewStore] = useState({ name: '', email: '', address: '', owner_id: '' });

  const fetchAll = async () => {
    const [statRes, userRes, storeRes] = await Promise.all([
      api.get('/admin/dashboard'),
      api.get('/admin/users', { params: userFilters }),
      api.get('/admin/stores', { params: storeFilters }),
    ]);
    setStats(statRes.data);
    setUsers(userRes.data);
    setStores(storeRes.data);
  };

  useEffect(() => {
    fetchAll();
  }, [userFilters, storeFilters]);

  const handleAddUser = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/users', newUser);
      alert('User added!');
      setNewUser({ name: '', email: '', password: '', address: '', role: 'USER' });
      fetchAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Error adding user');
    }
  };

  const handleAddStore = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/stores', newStore);
      alert('Store added!');
      setNewStore({ name: '', email: '', address: '', owner_id: '' });
      fetchAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Error adding store');
    }
  };

  const storeOwners = users.filter((u) => u.role === 'STORE_OWNER');

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-6xl mx-auto p-6 space-y-8">
        <h2 className="text-2xl font-bold text-slate-800">System Administrator Dashboard</h2>

        {/* 3 Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-indigo-600">
            <p className="text-sm font-medium text-slate-500">Total Users</p>
            <p className="text-3xl font-bold text-slate-800 mt-1">{stats.totalUsers}</p>
          </div>
          <div className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-emerald-600">
            <p className="text-sm font-medium text-slate-500">Total Stores</p>
            <p className="text-3xl font-bold text-slate-800 mt-1">{stats.totalStores}</p>
          </div>
          <div className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-amber-500">
            <p className="text-sm font-medium text-slate-500">Total Submitted Ratings</p>
            <p className="text-3xl font-bold text-slate-800 mt-1">{stats.totalRatings}</p>
          </div>
        </div>

        {/* Add User & Add Store Forms */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <form onSubmit={handleAddUser} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-3">
            <h3 className="text-lg font-bold text-slate-800">Add New User</h3>
            <input
              placeholder="Name (20-60 chars)"
              required
              value={newUser.name}
              onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
            <input
              type="email"
              placeholder="Email"
              required
              value={newUser.email}
              onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
            <input
              type="password"
              placeholder="Password (8-16 chars, 1 Upper, 1 Special)"
              required
              value={newUser.password}
              onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
            <input
              placeholder="Address"
              value={newUser.address}
              onChange={(e) => setNewUser({ ...newUser, address: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
            <select
              value={newUser.role}
              onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
            >
              <option value="USER">Normal User</option>
              <option value="ADMIN">System Admin</option>
              <option value="STORE_OWNER">Store Owner</option>
            </select>
            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition cursor-pointer"
            >
              Create User
            </button>
          </form>

          <form onSubmit={handleAddStore} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-3">
            <h3 className="text-lg font-bold text-slate-800">Add New Store</h3>
            <input
              placeholder="Store Name (20-60 chars)"
              required
              value={newStore.name}
              onChange={(e) => setNewStore({ ...newStore, name: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
            <input
              type="email"
              placeholder="Store Email"
              required
              value={newStore.email}
              onChange={(e) => setNewStore({ ...newStore, email: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
            <input
              placeholder="Store Address"
              required
              value={newStore.address}
              onChange={(e) => setNewStore({ ...newStore, address: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
            <select
              value={newStore.owner_id}
              onChange={(e) => setNewStore({ ...newStore, owner_id: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
            >
              <option value="">-- Assign Store Owner (Optional) --</option>
              {storeOwners.map((owner) => (
                <option key={owner.id} value={owner.id}>
                  {owner.name} ({owner.email})
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition cursor-pointer"
            >
              Create Store
            </button>
          </form>
        </div>

        {/* Users List + Filters */}
        <div>
          <h3 className="text-lg font-bold text-slate-800 mb-3">
            All Users <span className="text-xs font-normal text-slate-500">(Click a row to view details)</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
            <input
              placeholder="Filter Name"
              onChange={(e) => setUserFilters({ ...userFilters, name: e.target.value })}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
            />
            <input
              placeholder="Filter Email"
              onChange={(e) => setUserFilters({ ...userFilters, email: e.target.value })}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
            />
            <input
              placeholder="Filter Address"
              onChange={(e) => setUserFilters({ ...userFilters, address: e.target.value })}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
            />
            <select
              onChange={(e) => setUserFilters({ ...userFilters, role: e.target.value })}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
            >
              <option value="">All Roles</option>
              <option value="USER">USER</option>
              <option value="ADMIN">ADMIN</option>
              <option value="STORE_OWNER">STORE_OWNER</option>
            </select>
          </div>
          <SortableTable
            onRowClick={(u) => setSelectedUser(u)}
            columns={[
              { key: 'name', label: 'Name' },
              { key: 'email', label: 'Email' },
              { key: 'address', label: 'Address' },
              { key: 'role', label: 'Role' },
            ]}
            data={users}
          />
        </div>
                {/* Stores List + Filters */}
        <div>
          <h3 className="text-lg font-bold text-slate-800 mb-3">All Stores</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              placeholder="Filter Store Name"
              onChange={(e) => setStoreFilters({ ...storeFilters, name: e.target.value })}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
            />
            <input
              placeholder="Filter Email"
              onChange={(e) => setStoreFilters({ ...storeFilters, email: e.target.value })}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
            />
            <input
              placeholder="Filter Address"
              onChange={(e) => setStoreFilters({ ...storeFilters, address: e.target.value })}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
            />
          </div>
          <SortableTable
            columns={[
              { key: 'name', label: 'Store Name' },
              { key: 'email', label: 'Email' },
              { key: 'address', label: 'Address' },
              { key: 'rating', label: 'Rating', render: (s) => `${s.rating} ★` },
            ]}
            data={stores}
          />
        </div>

        {/* User Details Modal */}
        {selectedUser && (
          <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 p-4">
            <div className="bg-white p-6 rounded-xl shadow-xl w-full max-w-sm space-y-2 text-sm text-slate-700">
              <h3 className="text-lg font-bold text-slate-900 mb-2">User Details</h3>
              <p><span className="font-semibold">Name:</span> {selectedUser.name}</p>
              <p><span className="font-semibold">Email:</span> {selectedUser.email}</p>
              <p><span className="font-semibold">Address:</span> {selectedUser.address || 'N/A'}</p>
              <p><span className="font-semibold">Role:</span> {selectedUser.role}</p>
              {selectedUser.role === 'STORE_OWNER' && (
                <p><span className="font-semibold">Store Rating:</span> {selectedUser.rating ?? 'No ratings yet'} ★</p>
              )}
              <div className="pt-3 text-right">
                <button
                  onClick={() => setSelectedUser(null)}
                  className="bg-slate-800 hover:bg-slate-700 text-white text-sm px-4 py-1.5 rounded-lg cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
