import { useEffect, useState } from 'react';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import SortableTable from '../components/SortableTable';

export default function UserStores() {
  const [stores, setStores] = useState([]);
  const [search, setSearch] = useState({ name: '', address: '' });

  const fetchStores = async () => {
    const res = await api.get('/user/stores', { params: search });
    setStores(res.data);
  };

  useEffect(() => {
    fetchStores();
  }, [search]);

  const handleRate = async (storeId, ratingValue) => {
    try {
      await api.post('/user/ratings', { store_id: storeId, rating: ratingValue });
      fetchStores();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit rating');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-5xl mx-auto p-6 space-y-4">
        <h2 className="text-2xl font-bold text-slate-800">Registered Stores</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            placeholder="Search by Store Name..."
            value={search.name}
            onChange={(e) => setSearch({ ...search, name: e.target.value })}
            className="border border-slate-300 rounded-lg px-3.5 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <input
            placeholder="Search by Address..."
            value={search.address}
            onChange={(e) => setSearch({ ...search, address: e.target.value })}
            className="border border-slate-300 rounded-lg px-3.5 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <SortableTable
          columns={[
            { key: 'name', label: 'Store Name' },
            { key: 'address', label: 'Address' },
            {
              key: 'overall_rating',
              label: 'Overall Rating',
              render: (s) => <span className="font-semibold text-amber-600">{s.overall_rating} ★</span>,
            },
            {
              key: 'user_rating',
              label: 'Your Submitted Rating',
              render: (s) =>
                s.user_rating ? (
                  <span className="bg-emerald-100 text-emerald-800 text-xs font-semibold px-2.5 py-1 rounded-full">
                    {s.user_rating} ★
                  </span>
                ) : (
                  <span className="text-slate-400 text-xs">Not rated</span>
                ),
            },
            {
              key: 'actions',
              label: 'Submit / Modify Rating',
              sortable: false,
              render: (s) => (
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => handleRate(s.id, star)}
                      className={`px-2.5 py-1 rounded text-xs font-medium transition cursor-pointer ${
                        s.user_rating === star
                          ? 'bg-amber-400 text-slate-900 font-bold shadow-sm'
                          : 'bg-slate-200 hover:bg-slate-300 text-slate-700'
                      }`}
                    >
                      {star} ★
                    </button>
                  ))}
                </div>
              ),
            },
          ]}
          data={stores}
        />
      </div>
    </div>
  );
}