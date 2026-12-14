import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [msg, setMsg] = useState({ text: '', isError: false });

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    setMsg({ text: '', isError: false });
    try {
      const res = await api.put('/auth/update-password', passwords);
      setMsg({ text: res.data.message, isError: false });
      setPasswords({ currentPassword: '', newPassword: '' });
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Failed to update password', isError: true });
    }
  };

  return (
    <>
      <nav className="bg-slate-900 text-white px-6 py-4 shadow-md flex flex-wrap justify-between items-center gap-4">
        <div className="flex items-center gap-3">
          <span className="text-lg font-bold tracking-tight">Store Rating Platform</span>
          <span className="bg-indigo-600 text-xs font-semibold px-2.5 py-1 rounded-full uppercase">
            {user?.role}
          </span>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-sm text-slate-300 hidden sm:inline">{user?.name}</span>
          {(user?.role === 'USER' || user?.role === 'STORE_OWNER') && (
            <button
              onClick={() => setShowModal(true)}
              className="bg-slate-700 hover:bg-slate-600 text-sm px-3.5 py-2 rounded-md transition cursor-pointer"
            >
              Update Password
            </button>
          )}
          <button
            onClick={handleLogout}
            className="bg-red-600 hover:bg-red-700 text-sm font-medium px-3.5 py-2 rounded-md transition cursor-pointer"
          >
            Logout
          </button>
        </div>
      </nav>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 p-4">
          <form
            onSubmit={handlePasswordUpdate}
            className="bg-white rounded-xl shadow-xl p-6 w-full max-w-sm space-y-4"
          >
            <h3 className="text-lg font-bold text-slate-800">Update Password</h3>
            {msg.text && (
              <p className={`text-sm ${msg.isError ? 'text-red-600' : 'text-emerald-600'}`}>
                {msg.text}
              </p>
            )}
            <input
              type="password"
              placeholder="Current Password"
              required
              value={passwords.currentPassword}
              onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <input
              type="password"
              placeholder="New Password (8-16 chars, 1 Upper, 1 Special)"
              required
              value={passwords.newPassword}
              onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowModal(false);
                  setMsg({ text: '', isError: false });
                }}
                className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                Close
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg cursor-pointer"
              >
                Save Password
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
